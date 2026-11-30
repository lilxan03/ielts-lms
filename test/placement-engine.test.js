const test = require('node:test');
const assert = require('node:assert/strict');
const PE = require('../js/placement-engine.js');

test('PLACEMENT_ITEMS covers B1/B2/C1 across all 4 diagnostic domains with valid answers', () => {
  assert.equal(PE.PLACEMENT_ITEMS.length, 24);
  ['B1', 'B2', 'C1'].forEach(cefr => {
    const items = PE.PLACEMENT_ITEMS.filter(item => item.cefr === cefr);
    assert.equal(items.length, 8, `${cefr} should have 8 calibrated items`);
  });
  PE.PLACEMENT_ITEMS.forEach(item => {
    assert.ok(PE.DOMAINS.includes(item.domain), `invalid domain on ${item.id}`);
    assert.ok(item.opts.includes(item.ans), `answer missing from opts on ${item.id}`);
    assert.ok(item.difficulty >= 4.0 && item.difficulty <= 8.0);
  });
});

test('Adaptive CAT routes consistent high-accuracy learner to C1 Mastery and unlocks mastery_m1', () => {
  let session = PE.createPlacementSession();
  while (!session.completed) {
    const item = PE.selectNextItem(session);
    assert.ok(item);
    session = PE.submitPlacementAnswer(session, item, item.ans);
  }
  const result = PE.computePlacementResult(session);
  assert.equal(result.cefr, 'C1');
  assert.equal(result.courseKey, 'mastery');
  assert.deepEqual(result.unlockedTiers, ['mastery_m1']);
  assert.ok(result.total >= 8 && result.total <= 12);
  assert.ok(result.theta >= 6.65);
  PE.DOMAINS.forEach(d => {
    assert.ok(result.domainStats[d].total >= 1, `domain ${d} must be sampled`);
  });
});

test('Adaptive CAT routes consistent low-accuracy learner to B1 Foundation', () => {
  let session = PE.createPlacementSession();
  while (!session.completed) {
    const item = PE.selectNextItem(session);
    assert.ok(item);
    const wrong = item.opts.find(o => o !== item.ans);
    session = PE.submitPlacementAnswer(session, item, wrong);
  }
  const result = PE.computePlacementResult(session);
  assert.equal(result.cefr, 'B1');
  assert.equal(result.courseKey, 'foundation');
  assert.deepEqual(result.unlockedTiers, []);
  assert.ok(result.theta < 5.35);
});

test('Adaptive CAT routes alternating mid-level learner to B2 Intensive with intensive_m1 bypass', () => {
  let session = PE.createPlacementSession();
  let step = 0;
  while (!session.completed) {
    const item = PE.selectNextItem(session);
    assert.ok(item);
    const chooseCorrect = step % 2 === 0;
    const answer = chooseCorrect ? item.ans : item.opts.find(o => o !== item.ans);
    session = PE.submitPlacementAnswer(session, item, answer);
    step++;
  }
  const result = PE.computePlacementResult(session);
  assert.equal(result.cefr, 'B2');
  assert.equal(result.courseKey, 'intensive');
  assert.deepEqual(result.unlockedTiers, ['intensive_m1']);
  assert.ok(result.theta >= 5.35 && result.theta < 6.65);
});
