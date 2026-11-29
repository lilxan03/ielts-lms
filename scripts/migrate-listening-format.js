const fs = require('node:fs');
const path = require('node:path');
const {
  findServiceAccountPath,
  normalizeMatchingQuestion
} = require('./import-test');

const ROOT_DIR = path.join(__dirname, '..');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function normalizeStatement(value, id, groupIds = []) {
  const text = String(value || '')
    .replace(/<img\b[^>]*>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(new RegExp(`^\\s*(?:Question\\s*)?${id}[.)]?\\s*`, 'i'), '')
    .trim();

  const groupIdSet = new Set(groupIds.map(Number));
  const groupMarkers = [...text.matchAll(/(?:^|\s)(\d+)[.)]\s+/g)]
    .filter(match => groupIdSet.has(Number(match[1])));
  const placeholdersOnly = /^(?:(?:\d+[.)]?\s*)?Question\s*\d+|\d+[.)]?)(?:\s+(?:(?:\d+[.)]?\s*)?Question\s*\d+|\d+[.)]?))*$/i;
  if (!text
    || /^\d+[.)]?$/.test(text)
    || /^SECTION\s+\d+$/i.test(text)
    || placeholdersOnly.test(text)
    || groupMarkers.length > 1) return '';
  return text.replace(/\s+(?:SECTION|PART)\s+\d+\s*$/i, '').trim();
}

function extractMapImage(questions, sourceQuestion) {
  if (sourceQuestion.image) return sourceQuestion.image;

  for (const question of questions) {
    if (question.image) return question.image;
    const match = String(question.text || '').match(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i);
    if (match) return match[1];
  }
  return '';
}

function getMatchingSourceItems(question, ids) {
  const text = String(question?.text || '').trim();
  const listItems = [...text.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(match => match[1].trim());
  const lines = listItems.length
    ? listItems
    : text
      .replace(/<\/p>\s*<p\b[^>]*>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/^<p\b[^>]*>|<\/p>$/gi, '')
      .split(/\n+/)
      .map(line => line.trim())
      .filter(Boolean);
  const targetIds = new Set(ids.map(Number));
  const items = new Map();
  const unnumbered = [];
  const setItem = (id, value) => {
    if (!normalizeStatement(items.get(id), id, ids) && normalizeStatement(value, id, ids)) {
      items.set(id, value);
    } else if (!items.has(id)) {
      items.set(id, value);
    }
  };

  for (const line of lines) {
    const markers = [...line.matchAll(/(?:^|\s)(\d+)[.)]\s+/g)];
    if (!markers.length) {
      unnumbered.push(line);
      continue;
    }

    for (let index = 0; index < markers.length; index++) {
      const marker = markers[index];
      const id = Number(marker[1]);
      if (!targetIds.has(id)) continue;
      const start = marker.index + marker[0].length;
      const end = markers[index + 1]?.index ?? line.length;
      const value = line.slice(start, end).trim();
      const nested = value.match(/^\s*(\d+)[.)]?\s+([\s\S]+)$/);
      if (nested && targetIds.has(Number(nested[1])) && Number(nested[1]) !== id) {
        setItem(Number(nested[1]), nested[2].trim());
      } else {
        setItem(id, value);
      }
    }
  }

  if (!items.size) {
    ids.forEach((id, index) => {
      if (unnumbered[index]) items.set(Number(id), unnumbered[index]);
    });
  }
  return items;
}

function getMatchingItems(ids, questionsById, sourceQuestion) {
  const sourceItems = getMatchingSourceItems(sourceQuestion, ids);
  return ids.map(id => {
    const question = questionsById.get(Number(id));
    const existingItem = question?.items?.find(item => Number(item.id) === Number(id));
    const sourceText = normalizeStatement(sourceItems.get(Number(id)), id, ids);
    const liveText = normalizeStatement(existingItem?.text, id, ids)
      || normalizeStatement(question?.text, id, ids);
    return {
      id: Number(id),
      text: sourceText || liveText
    };
  });
}

function answerMatchesOptions(answer, options) {
  const value = String(answer || '').trim();
  if (!value) return false;
  const label = value.match(/^([A-Z])\b/i)?.[1]?.toUpperCase();
  return (options || []).some(option => {
    const choice = String(option || '').trim();
    return choice === value || (label && choice.match(/^([A-Z])\b/i)?.[1]?.toUpperCase() === label);
  });
}

function rebuildListeningPart(sourcePart, livePart) {
  if (!sourcePart || !livePart || !Array.isArray(livePart.questions)) {
    throw new Error('Listening source and live part must both contain question arrays');
  }

  const sourceGroups = (sourcePart.questions || []).filter(question =>
    /^matching_/.test(String(question.type || '')) || /^map_labelling_/.test(String(question.type || ''))
  );
  if (!sourceGroups.length) return { part: clone(livePart), changed: false, matchingGroups: 0, mapGroups: 0, ids: 0 };

  const questionsById = new Map();
  for (const question of livePart.questions) {
    for (const id of question.ids || []) {
      const numericId = Number(id);
      if (questionsById.has(numericId)) throw new Error(`Duplicate live Listening question ID ${numericId}`);
      questionsById.set(numericId, question);
    }
  }

  const targetIds = new Set();
  const normalizedGroups = [];
  let matchingGroups = 0;
  let mapGroups = 0;
  for (const sourceQuestion of sourceGroups) {
    const ids = (sourceQuestion.ids || []).map(Number).filter(Number.isFinite);
    if (!ids.length) throw new Error(`Listening ${sourceQuestion.type} block has no question IDs`);
    for (const id of ids) {
      if (targetIds.has(id)) throw new Error(`Duplicate source Listening question ID ${id}`);
      if (!questionsById.has(id)) throw new Error(`Live Listening question ${id} is missing`);
      targetIds.add(id);
    }

    const liveQuestions = [...new Set(ids.map(id => questionsById.get(id)))];
    if (liveQuestions.some(question => (question.ids || []).some(id => !ids.includes(Number(id))))) {
      throw new Error(`Live question block crosses a source Listening group at Q${ids[0]}`);
    }

    const question = clone(sourceQuestion);
    const isMap = /^map_labelling_/.test(question.type);
    if (isMap) {
      question.image = extractMapImage(liveQuestions, question);
      mapGroups++;
    } else {
      normalizeMatchingQuestion(question);
      question.items = getMatchingItems(ids, questionsById, question);
      question.reusable = Boolean(question.reusable)
        || /\b(?:may|can)\s+use\s+any\s+(?:letter|option)\s+more than once\b/i.test(String(question.instruction || ''));
      matchingGroups++;
    }

    const correctAnswers = { ...(question.correctAnswers || {}) };
    for (const id of ids) {
      const sourceAnswer = question.correctAnswers?.[id];
      const liveAnswer = questionsById.get(id)?.correctAnswers?.[id];
      if (answerMatchesOptions(liveAnswer, question.options)) {
        correctAnswers[id] = liveAnswer;
      } else if (answerMatchesOptions(sourceAnswer, question.options)) {
        correctAnswers[id] = sourceAnswer;
      } else if (liveAnswer !== undefined) {
        correctAnswers[id] = liveAnswer;
      } else if (sourceAnswer !== undefined) {
        correctAnswers[id] = sourceAnswer;
      }
    }
    question.correctAnswers = correctAnswers;

    const livePoints = liveQuestions.reduce((total, item) => total + (Number(item.points) || 0), 0);
    if (livePoints > 0) question.points = livePoints;
    normalizedGroups.push(question);
  }

  const questions = livePart.questions.filter(question =>
    !(question.ids || []).some(id => targetIds.has(Number(id)))
  );
  questions.push(...normalizedGroups);
  questions.sort((left, right) => {
    const leftId = Math.min(...(left.ids || []).map(Number));
    const rightId = Math.min(...(right.ids || []).map(Number));
    return leftId - rightId;
  });

  const part = { ...clone(livePart), questions };
  return {
    part,
    changed: JSON.stringify(part.questions) !== JSON.stringify(livePart.questions),
    matchingGroups,
    mapGroups,
    ids: targetIds.size
  };
}

function rebuildListeningParts(source, liveParts) {
  if (!Array.isArray(source?.parts) || !Array.isArray(liveParts)) {
    throw new Error(`Listening test ${source?.id || '(unknown)'} must have parts`);
  }
  if (source.parts.length !== liveParts.length) {
    throw new Error(`Part count mismatch for ${source.id}: source ${source.parts.length}, live ${liveParts.length}`);
  }

  const parts = clone(liveParts);
  const summary = { changedParts: 0, matchingGroups: 0, mapGroups: 0, ids: 0 };
  for (let index = 0; index < source.parts.length; index++) {
    const result = rebuildListeningPart(source.parts[index], parts[index]);
    parts[index] = result.part;
    if (result.changed) summary.changedParts++;
    summary.matchingGroups += result.matchingGroups;
    summary.mapGroups += result.mapGroups;
    summary.ids += result.ids;
  }
  return { parts, ...summary };
}

function loadSources() {
  const dir = path.join(ROOT_DIR, 'tests-source');
  return fs.readdirSync(dir)
    .filter(name => /^orig-vol\d+-listening-test\d+\.json$/.test(name))
    .map(name => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')));
}

function initFirestore() {
  const admin = require('firebase-admin');
  if (!admin.apps.length) {
    const projectId = process.env.GCLOUD_PROJECT || 'khanh-ielts-v2';
    const keyPath = findServiceAccountPath();
    if (keyPath) {
      const serviceAccount = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.project_id || projectId
      });
    } else {
      admin.initializeApp({ projectId });
    }
  }
  return admin.firestore();
}

async function main() {
  const apply = process.argv.includes('--apply');
  const admin = require('firebase-admin');
  const sources = loadSources();
  const db = initFirestore();
  const summary = { mode: apply ? 'apply' : 'dry-run', documents: 0, updatedDocuments: 0, matchingGroups: 0, mapGroups: 0, questionIds: 0 };

  for (const source of sources) {
    const ref = db.collection('tests').doc(source.id);
    const snapshot = await ref.get();
    if (!snapshot.exists) throw new Error(`Firestore document tests/${source.id} does not exist`);
    const live = snapshot.data();
    if (live.module !== 'listening') throw new Error(`Firestore document tests/${source.id} is not a Listening test`);
    let result = rebuildListeningParts(source, live.parts || []);

    if (apply && result.changedParts) {
      result = await db.runTransaction(async transaction => {
        const current = await transaction.get(ref);
        if (!current.exists) throw new Error(`Firestore document tests/${source.id} was deleted`);
        const latest = current.data();
        if (latest.module !== 'listening') throw new Error(`Firestore document tests/${source.id} is not a Listening test`);
        const rebuilt = rebuildListeningParts(source, latest.parts || []);
        if (rebuilt.changedParts) transaction.update(ref, { parts: rebuilt.parts });
        return rebuilt;
      });
    }

    summary.documents++;
    if (result.changedParts) summary.updatedDocuments++;
    summary.matchingGroups += result.matchingGroups;
    summary.mapGroups += result.mapGroups;
    summary.questionIds += result.ids;
  }

  console.log(JSON.stringify(summary, null, 2));
  if (admin.apps.length) await admin.app().delete();
}

if (require.main === module) {
  main().catch(async error => {
    console.error(`Listening format migration failed: ${error.message}`);
    const admin = require('firebase-admin');
    if (admin.apps.length) await admin.app().delete();
    process.exitCode = 1;
  });
}

module.exports = { rebuildListeningPart, rebuildListeningParts };
