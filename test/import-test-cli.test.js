const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { compileTestSource, normalizeMatchingQuestion } = require('../scripts/import-test');
const { rebuildListeningPart } = require('../scripts/migrate-listening-format');

test('compiles Cam 16 Reading Test 2 Part 1 with passage, TFNG Q1-8, and Note Completion Q9-13', () => {
  const sourcePath = path.join(__dirname, '..', 'tests-source', 'cam16-reading-test2.json');
  const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  const compiled = compileTestSource(source);

  assert.equal(compiled.id, 't_1791805707037_ubm5e');
  assert.equal(compiled.module, 'reading');
  assert.equal(compiled.parts.length, 3);

  const part1 = compiled.parts[0];
  assert.equal(part1.title, 'The White Horse of Uffington');
  assert.ok(part1.text.includes('geoglyphs'), 'Part 1 should preserve the reading passage');
  assert.ok(part1.text.startsWith('<p>'), 'Passage should wrap paragraphs in clean <p> tags');
  assert.ok(!part1.text.includes('margin:0'), 'Passage paragraphs should not override .passage-text p spacing');
  assert.ok((part1.text.match(/<p>/g) || []).length >= 9, 'Passage should preserve all distinct paragraphs');
  assert.equal(part1.questions.length, 9);

  const allIds = part1.questions.flatMap(q => q.ids);
  assert.deepEqual(allIds, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);

  assert.equal(part1.questions[0].type, 'tfng');
  assert.equal(part1.questions[0].correctAnswers[1], 'True');
  assert.equal(part1.questions[1].correctAnswers[2], 'Not Given');
  assert.equal(part1.questions[3].correctAnswers[4], 'False');

  const noteBlock = part1.questions[8];
  assert.equal(noteBlock.type, 'fill_blanks');
  assert.deepEqual(noteBlock.ids, [9, 10, 11, 12, 13]);
  assert.deepEqual(noteBlock.correctAnswers, {
    9: 'Ridgeway',
    10: 'documents',
    11: 'soil',
    12: 'fertility',
    13: 'Rhiannon'
  });
});

test('merges updated part without overwriting existing other parts in Firestore doc', () => {
  const existingDoc = {
    id: 'cam16_reading_test2',
    title: 'Cambridge 16 - Reading Test 2',
    module: 'reading',
    topics: ['History'],
    difficulty: 'Cambridge 16',
    vocab: [{ term: 'geoglyph' }],
    parts: [
      { title: 'Old Part 1', text: 'old', questions: [] },
      { title: 'Existing Part 2', text: 'keep me', questions: [{ blockId: 'b_keep', type: 'tfng', ids: [14], points: 1, correctAnswers: { 14: 'True' } }] },
      { title: 'Reading Passage 3', text: '', questions: [] }
    ]
  };
  const sourcePath = path.join(__dirname, '..', 'tests-source', 'cam16-reading-test2.json');
  const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
  const merged = compileTestSource(source, { existingDoc, onlyPart: 1 });

  assert.equal(merged.parts[0].title, 'The White Horse of Uffington');
  assert.equal(merged.parts[1].title, 'Existing Part 2');
  assert.equal(merged.parts[1].text, 'keep me');
  assert.deepEqual(merged.vocab, [{ term: 'geoglyph' }]);
});

test('compiles Cam 17 Reading Tests 1-4 cleanly with inline gaps, matching_info grid, and footnotes', () => {
  const expectedIds = {
    1: 't_1791805707810_4l0my',
    2: 't_1791805708012_20mow',
    3: 't_1791805708214_ullpq',
    4: 't_1791805708435_d7sbb'
  };

  for (let t = 1; t <= 4; t++) {
    const sourcePath = path.join(__dirname, '..', 'tests-source', `cam17-reading-test${t}.json`);
    const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    const compiled = compileTestSource(source);

    assert.equal(compiled.id, expectedIds[t]);
    assert.equal(compiled.module, 'reading');
    assert.equal(compiled.parts.length, 3);

    const allIds = compiled.parts.flatMap(part => part.questions.flatMap(q => q.ids));
    assert.deepEqual(allIds, Array.from({ length: 40 }, (_, i) => i + 1));

    compiled.parts.forEach(part => {
      assert.ok(!part.text.includes('margin:0'), `Cam 17 T${t} passage should not contain margin:0`);
      assert.ok(!/<ul>|<li>/.test(part.text), `Cam 17 T${t} passage footnotes should not render as <ul>`);
      part.questions.forEach(q => {
        if (q.type === 'fill_blanks' || q.type === 'dnd_list') {
          assert.ok(!/<\/li>\s*<\/ul>\s*<p[^>]*>\s*\{(?:blank|drop):\d+\}/.test(q.text), `Split list item in Cam 17 T${t} Q${q.ids.join(',')}`);
          assert.ok(!/([^.?!:>])\s*<\/p>\s*<p[^>]*>\s*\{(?:blank|drop):\d+\}/.test(q.text), `Split paragraph before gap in Cam 17 T${t} Q${q.ids.join(',')}`);
          assert.ok(!/\{(?:blank|drop):\d+\}\s*<\/p>\s*<p[^>]*>\s*[a-z,;:.?!]/.test(q.text), `Split paragraph after gap in Cam 17 T${t} Q${q.ids.join(',')}`);
        }
        if (q.type === 'matching_info') {
          q.text.split('\n').forEach((line, idx) => {
            assert.ok(line.startsWith(`<b>${q.ids[idx]}.</b> `), `Matching info item ${q.ids[idx]} missing number prefix`);
          });
        }
      });
    });
  }

  // Matching Researchers is a drag-and-drop task, not the Matching Information table.
  const t2 = compileTestSource(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tests-source', 'cam17-reading-test2.json'), 'utf8')));
  const q19 = t2.parts[1].questions.find(q => q.ids.includes(19));
  assert.equal(q19.type, 'matching_drag_drop');
  assert.equal(q19.matchingKind, 'matching_statements');
  assert.equal(q19.reusable, true);

  // Specifically verify Test 4 Part 1 Q7-13 renders as a single intact HTML table
  const t4 = compileTestSource(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tests-source', 'cam17-reading-test4.json'), 'utf8')));
  const q7 = t4.parts[0].questions.find(q => q.ids.includes(7));
  assert.equal(q7.type, 'fill_blanks');
  assert.ok(q7.text.includes('<table') && q7.text.includes('{blank:7}') && q7.text.includes('{blank:13}') && !q7.text.includes('| **Method**'), 'Table completion should compile as one complete <table>');
});

test('all Vol reading TFNG blocks use the renderer-compatible tfng format', () => {
  const sourcesDir = path.join(__dirname, '..', 'tests-source');
  const volReadingFiles = fs.readdirSync(sourcesDir)
    .filter(name => /^vol\d+-reading-test\d+\.json$/.test(name));

  assert.ok(volReadingFiles.length > 0, 'Vol reading source files should exist');
  for (const name of volReadingFiles) {
    const source = JSON.parse(fs.readFileSync(path.join(sourcesDir, name), 'utf8'));
    for (const part of source.parts || []) {
      for (const question of part.questions || []) {
        if (question.subtype === 'true_false_ng' || question.type === 'true_false_ng') {
          assert.fail(`${name}: legacy TFNG format remains in ${question.blockId || 'unnamed block'}`);
        }
        if (question.type === 'tfng') {
          assert.ok(Array.isArray(question.options));
        }
      }
    }
  }
});

test('compiles legacy original Vol 9 sources without losing question content', () => {
  for (let testNumber = 1; testNumber <= 9; testNumber++) {
    const sourcePath = path.join(__dirname, '..', 'tests-source', `orig-vol9-reading-test${testNumber}.json`);
    if (!fs.existsSync(sourcePath)) continue;
    const source = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
    const compiled = compileTestSource(source);

    assert.equal(compiled.parts.length, source.parts.length);
    for (const part of compiled.parts) {
      assert.ok(part.questions.length > 0, `Vol 9 Test ${testNumber} should preserve question blocks`);
      for (const question of part.questions) {
        if (question.type === 'matching_headings') {
          assert.ok(question.ids.length > 0);
        }
        if (question.type === 'matching_info') {
          assert.ok(String(question.text || '').trim(), 'Matching information should retain its statements');
          assert.ok((question.options || []).length > 0, 'Matching information should retain its options');
        }
      }
    }

    const vol9Test3 = compileTestSource(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tests-source', 'orig-vol9-reading-test3.json'), 'utf8')));
    const datesBlock = vol9Test3.parts[2].questions.find(question => question.ids.includes(32));
    assert.equal(datesBlock.type, 'matching_drag_drop');
    assert.equal(datesBlock.matchingKind, 'matching_dates');

    const cam1 = compileTestSource(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tests-source', 'vol1-reading-test1.json'), 'utf8')));
    const informationBlock = cam1.parts.flatMap(part => part.questions).find(question => question.ids.includes(27));
    assert.equal(informationBlock.type, 'matching_info');
    assert.equal(informationBlock.matchingKind, 'matching_info');

    const sourcePartTwo = source.parts[1];
    const headingBlock = compiled.parts[1]?.questions?.find(question => question.type === 'matching_headings');
    if (sourcePartTwo?.questions?.some(question => question.type === 'matching_headings') && headingBlock) {
      assert.match(compiled.parts[1].text, /\{drop:\d+\}/);
    }
  }
});

test('normalizes only Matching Information to the table type', () => {
  const cases = [
    { subtype: 'matching_statements', matchingKind: 'matching_statements' },
    { subtype: 'matching_features', matchingKind: 'matching_features' },
    { subtype: 'matching_dates', matchingKind: 'matching_dates' },
    { subtype: 'matching_endings', matchingKind: 'matching_endings' }
  ];

  for (const { subtype, matchingKind } of cases) {
    const question = { type: 'matching_info', subtype, instruction: 'Match each item with an option.' };
    normalizeMatchingQuestion(question);
    assert.equal(question.type, 'matching_drag_drop', `${subtype} should use drag and drop`);
    assert.equal(question.matchingKind, matchingKind);
  }

  const infoQuestion = {
    type: 'matching_info',
    instruction: 'Which paragraph contains the following information?'
  };
  normalizeMatchingQuestion(infoQuestion);
  assert.equal(infoQuestion.type, 'matching_info');
  assert.equal(infoQuestion.matchingKind, 'matching_info');
});

test('restores Listening matching and map groups while preserving live answers and map images', () => {
  const sourcePart = {
    questions: [
      {
        type: 'matching_info',
        subtype: 'matching_statements',
        ids: [1, 2],
        instruction: 'Questions 1-2. Match each item to an option.',
        text: '1. First statement\n2. Second statement',
        options: ['A option', 'B option']
      },
      {
        type: 'map_labelling_grid',
        subtype: 'map_labelling_grid',
        ids: [3, 4],
        instruction: 'Label the map.',
        text: 'Room\nHall',
        options: ['A', 'B'],
        correctAnswers: { 3: 'A', 4: 'B' }
      }
    ]
  };
  const livePart = {
    title: 'Section 1',
    audioUrl: 'https://example.com/section-1.mp3',
    questions: [
      { type: 'multiple_choice', ids: [1], text: '<p>1. First statement</p>', options: ['A option', 'B option'], correctAnswers: { 1: 'A option' }, points: 1 },
      { type: 'multiple_choice', ids: [2], text: '<p>2. Second statement</p>', options: ['A option', 'B option'], correctAnswers: { 2: 'B option' }, points: 1 },
      { type: 'multiple_choice', ids: [3], text: '<p><img src="data:image/png;base64,abc"></p>', options: ['A', 'B'], correctAnswers: { 3: 'invalid' }, points: 1 },
      { type: 'multiple_choice', ids: [4], text: '<p>4. Hall</p>', options: ['A', 'B'], correctAnswers: { 4: 'B' }, points: 1 },
      { type: 'fill_blanks', ids: [5], text: 'Other question', correctAnswers: { 5: 'kept' } }
    ]
  };

  const result = rebuildListeningPart(sourcePart, livePart);
  const matching = result.part.questions.find(question => question.type === 'matching_drag_drop');
  const map = result.part.questions.find(question => question.type === 'map_labelling_grid');

  assert.equal(result.matchingGroups, 1);
  assert.equal(result.mapGroups, 1);
  assert.deepEqual(matching.ids, [1, 2]);
  assert.equal(matching.matchingKind, 'matching_statements');
  assert.equal(matching.text, sourcePart.questions[0].text);
  assert.deepEqual(matching.items, [
    { id: 1, text: 'First statement' },
    { id: 2, text: 'Second statement' }
  ]);
  assert.deepEqual(matching.correctAnswers, { 1: 'A option', 2: 'B option' });
  assert.deepEqual(map.ids, [3, 4]);
  assert.equal(map.image, 'data:image/png;base64,abc');
  assert.deepEqual(map.correctAnswers, { 3: 'A', 4: 'B' });
  assert.equal(result.part.audioUrl, livePart.audioUrl);
  assert.deepEqual(result.part.questions.find(question => question.ids?.includes(5)), livePart.questions[4]);

  const secondRun = rebuildListeningPart(sourcePart, result.part);
  assert.deepEqual(secondRun.part, result.part);
  assert.equal(secondRun.changed, false);
});

test('recovers matching statements from numbered source text when live items are placeholders', () => {
  const sourcePart = {
    questions: [{
      type: 'matching_info',
      subtype: 'matching_statements',
      ids: [8, 9, 10],
      instruction: 'Questions 8-10. Match each item to an option.',
      text: '8. Question 8\n9. 10 Nested recoverable statement\n10. SECTION 4',
      options: ['A option', 'B option'],
      correctAnswers: { 8: 'A option', 9: 'B option', 10: 'A option' }
    }]
  };
  const livePart = {
    title: 'Section 1',
    questions: [
      { type: 'multiple_choice', ids: [8], text: 'Question 8', correctAnswers: { 8: 'A option' } },
      { type: 'multiple_choice', ids: [9], text: 'Question 9', correctAnswers: { 9: 'B option' } },
      { type: 'multiple_choice', ids: [10], text: 'SECTION 4', correctAnswers: { 10: 'A option' } }
    ]
  };

  const result = rebuildListeningPart(sourcePart, livePart);
  const matching = result.part.questions[0];
  assert.deepEqual(matching.items, [
    { id: 8, text: '' },
    { id: 9, text: '' },
    { id: 10, text: 'Nested recoverable statement' }
  ]);
});

test('Vol matching blocks render one complete statement per question', () => {
  const sourcesDir = path.join(__dirname, '..', 'tests-source');
  const volFiles = fs.readdirSync(sourcesDir)
    .filter(name => /^vol\d+-(reading|listening)-test\d+\.json$/.test(name));
  const player = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'test-player.js'), 'utf8');
  const grading = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'grading-review.js'), 'utf8');
  let matchingBlockCount = 0;

  const getItems = value => {
    const text = String(value || '').trim();
    const listItems = [...text.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(match => match[1].trim());
    if (listItems.length) return listItems;
    return text
      .replace(/<\/p>\s*<p\b[^>]*>/gi, '\n')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/^<p\b[^>]*>|<\/p>$/gi, '')
      .split(/\n+/)
      .map(item => item.trim())
      .filter(Boolean);
  };

  for (const name of volFiles) {
    const source = JSON.parse(fs.readFileSync(path.join(sourcesDir, name), 'utf8'));
    for (const [partIndex, part] of (source.parts || []).entries()) {
      for (const question of part.questions || []) {
        if (!String(question.text || '').trim() && question.type !== 'matching_headings') {
          assert.fail(`${name} part ${partIndex + 1}: Q${question.ids?.join(',')} has no question content`);
        }
        if (question.type !== 'matching_info') continue;

        let statements = getItems(question.text);
        const firstId = question.ids?.[0];
        const instructionStatement = firstId
          ? getItems(question.instruction).map(item => {
            const plain = item.replace(/<[^>]*>/g, '').trim();
            return plain.match(new RegExp(`^${firstId}[.)]?\\s+(.+)$`, 'i'))?.[1] || '';
          }).find(Boolean)
          : '';
        if (instructionStatement) {
          statements = statements.filter(item =>
            !new RegExp(`^\\s*(?:<[^>]+>\\s*)*Question\\s*${firstId}\\s*(?:<\\/[^>]+>\\s*)*$`, 'i').test(item));
          statements.unshift(instructionStatement);
        }
        assert.equal(
          statements.length,
          question.ids.length,
          `${name} part ${partIndex + 1}: matching block ${question.blockId} must have one statement for every question`
        );
        matchingBlockCount++;
      }
    }
  }

  const vol7Test1 = JSON.parse(fs.readFileSync(path.join(sourcesDir, 'vol7-reading-test1.json'), 'utf8'));
  const recoveredStatement = vol7Test1.parts[1].questions.find(question => question.type === 'matching_info');
  assert.match(recoveredStatement.text, /Question 14/i);
  assert.match(recoveredStatement.instruction, /In describing the appeal of monumental ruins/i);

  assert.ok(matchingBlockCount > 0, 'Vol sources should contain matching questions');
  assert.match(player, /<li\b[^>]*>/);
  assert.match(player, /extractNumberedInstruction/);
  assert.match(player, /Question text is missing for this item/);
  assert.match(player, /getMatchingStatementsById\(rawText, q\.ids\)/);
  assert.match(player, /Question\\s\*\\d\+/);
  assert.match(grading, /sourceById\.get\(Number\(id\)\)/);
  assert.match(grading, /Question\\s\*\\d\+/);
  assert.match(player, /Drop a heading here/);
  assert.match(player, /Kéo một tiêu đề vào ô tương ứng trong bài đọc/);
  assert.doesNotMatch(player, /Choose a heading for question/);
  assert.match(player, /isMatchingInfoBlock = q\.type === 'matching_info'/);
  assert.match(player, /if \(!isMatchingInfoBlock\)/);
  assert.match(player, /Drag and drop an option to match each item/);
  assert.match(player, /class="matching-info-table mb-2 w-full max-w-full overflow-x-auto/);
  assert.match(player, /<table class="w-full min-w-\[720px\] table-fixed/);
  assert.ok(player.includes("<colgroup><col style=\"width:55%\">${cols.map(() => '<col>').join('')}</colgroup>"));
  assert.doesNotMatch(player, /class="w-full min-w-max border-collapse bg-white"/);
  assert.doesNotMatch(player, /min-w-\[22rem\]/);
  assert.match(player, /<input type="radio" name="q-\$\{id\}" value="\$\{escapeLatexOption\(option\)\}"/);
});

test('test player keeps legacy true_false_ng blocks renderable', () => {
  const playerPath = path.join(__dirname, '..', 'public', 'js', 'test-player.js');
  const gradingPath = path.join(__dirname, '..', 'public', 'js', 'grading-review.js');
  const player = fs.readFileSync(playerPath, 'utf8');
  const grading = fs.readFileSync(gradingPath, 'utf8');

  assert.match(player, /q\.type === 'true_false_ng'/);
  assert.match(player, /\['True','False','Not Given'\]/);
  assert.match(player, /singleOrderedListItem = rawText\.match/);
  assert.match(player, /if \(singleOrderedListItem\) rawText = singleOrderedListItem\[1\]/);
  assert.match(grading, /q\.type === 'true_false_ng'/);
});
test('splits inline Listening statements and rejects copied multi-question placeholders', () => {
  const sourcePart = {
    questions: [{
      type: 'matching_info',
      subtype: 'matching_statements',
      ids: [1, 2],
      instruction: 'Questions 1-2. Match each statement to an option.',
      text: '1. First statement 2. Second statement',
      options: ['A', 'B']
    }]
  };
  const repeatedBlockText = '1. First statement 2. Second statement';
  const livePart = {
    questions: [
      { type: 'multiple_choice', ids: [1], text: repeatedBlockText },
      { type: 'multiple_choice', ids: [2], text: repeatedBlockText }
    ]
  };

  const result = rebuildListeningPart(sourcePart, livePart);
  const matching = result.part.questions[0];
  assert.deepEqual(matching.items, [
    { id: 1, text: 'First statement' },
    { id: 2, text: 'Second statement' }
  ]);
  assert.equal(rebuildListeningPart(sourcePart, result.part).changed, false);

  const placeholderSource = {
    questions: [{
      ...sourcePart.questions[0],
      text: '1. Question 1 2. Question 2'
    }]
  };
  const placeholders = rebuildListeningPart(placeholderSource, {
    questions: [
      { type: 'multiple_choice', ids: [1], text: 'Question 1 2. Question 2' },
      { type: 'multiple_choice', ids: [2], text: 'Question 1 2. Question 2' }
    ]
  }).part.questions[0];
  assert.deepEqual(placeholders.items, [
    { id: 1, text: '' },
    { id: 2, text: '' }
  ]);
});
