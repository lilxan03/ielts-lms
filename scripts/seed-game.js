#!/usr/bin/env node
'use strict';
// Seeds game_tiers + game_quests. Usage: node scripts/seed-game.js [--dry-run]
const fs = require('fs');
const path = require('path');
const { tiers, quests } = require('./game-seed-data.js');
const { validateQuest } = require('../js/game-engine.js');

const ROOT_DIR = path.resolve(__dirname, '..');

function projectId() {
  if (process.env.FIREBASE_PROJECT_ID) return process.env.FIREBASE_PROJECT_ID;
  try { return JSON.parse(fs.readFileSync(path.join(ROOT_DIR, '.firebaserc'), 'utf8')).projects.default; } catch (_) {}
  return 'khanh-ielts-v2';
}

function initFirestore() {
  const admin = require('firebase-admin');
  if (!admin.apps.length) {
    const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (keyPath && fs.existsSync(keyPath)) {
      const sa = JSON.parse(fs.readFileSync(keyPath, 'utf8'));
      admin.initializeApp({ credential: admin.credential.cert(sa), projectId: sa.project_id || projectId() });
    } else {
      admin.initializeApp({ projectId: projectId() });
    }
  }
  return admin.firestore();
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const problems = quests.flatMap(q => validateQuest(q).map(e => `${q.id}: ${e}`));
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log(`${tiers.length} tiers, ${quests.length} quests validated.`);
  if (dryRun) { console.log('Dry run - nothing written.'); return; }
  const db = initFirestore();
  const batch = db.batch();
  tiers.forEach(t => batch.set(db.collection('game_tiers').doc(t.id), t));
  quests.forEach(q => batch.set(db.collection('game_quests').doc(q.id), q));
  await batch.commit();
  console.log('Seeded game_tiers and game_quests.');
}

main().catch(err => { console.error(err); process.exit(1); });
