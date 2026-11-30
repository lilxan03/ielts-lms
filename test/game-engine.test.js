const assert = require('node:assert/strict');
const test = require('node:test');
const G = require('../js/game-engine.js');
const { quests, tiers } = require('../scripts/game-seed-data.js');

test('defines 4 tiers with chained unlock rules', () => {
    assert.equal(G.TIERS.length, 4);
    assert.equal(G.TIERS[0].unlock_rules.type, 'none');
    assert.equal(G.TIERS[1].unlock_rules.tier_id, G.TIERS[0].id);
    assert.equal(tiers.length, 4);
});

test('seed: 2 quests + 1 boss fight, all valid, in Tier 1', () => {
    assert.equal(quests.length, 3);
    assert.equal(quests.filter(q => q.is_boss_fight).length, 1);
    quests.forEach(q => {
        assert.deepEqual(G.validateQuest(q), [], q.id);
        assert.equal(q.tier_id, 'tier_1_camp');
    });
});

test('validateQuest flags missing stages, bad loot counts and conflicting flags', () => {
    const bad = { ...quests[0], is_side_quest: true, is_boss_fight: true, stages: { BRIEFING: { questions: [{}], loot_candidates: [{}] } } };
    const errors = G.validateQuest(bad);
    assert.ok(errors.some(e => e.includes('CRAFTING')));
    assert.ok(errors.some(e => e.includes('loot_candidates')));
    assert.ok(errors.some(e => e.includes('both')));
});

test('levelFromXp maps XP to Lv.1-5', () => {
    assert.equal(G.levelFromXp(0), 1);
    assert.equal(G.levelFromXp(99), 1);
    assert.equal(G.levelFromXp(100), 2);
    assert.equal(G.levelFromXp(500), 4);
    assert.equal(G.levelFromXp(5000), 5);
});

test('applySkillResult accumulates xp and accuracy', () => {
    const a = G.applySkillResult(null, { question_type: 'tfng', skill: 'reading', correct: 4, total: 5 });
    assert.equal(a.xp, 40);
    assert.equal(a.accuracy, 0.8);
    const b = G.applySkillResult(a, { question_type: 'tfng', skill: 'reading', correct: 5, total: 5, xp: 80 });
    assert.equal(b.level, 2);
    assert.equal(b.attempts, 2);
    assert.equal(b.accuracy, 0.9);
});

test('findLootUsed detects looted phrases case-insensitively', () => {
    const used = G.findLootUsed('A Fixed  time helps us feel less stressed.', ['a fixed time', 'feel less stressed', 'increase anxiety']);
    assert.deepEqual(used, ['a fixed time', 'feel less stressed']);
});
