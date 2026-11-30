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

// ---------- Phase 2: unlock engine ----------
const Q1 = 'camp_q1_daily_routine_tfng';
const Q2 = 'camp_q2_home_life_headings';
const BOSS = 'camp_boss_daily_life';
const done = (accuracy = 1) => ({ status: 'completed', best_accuracy: accuracy });
const states = (road, tierId) => Object.fromEntries(road.find(r => r.tier.id === tierId).quests.map(x => [x.quest.id, x.state]));

test('new player: only the first Quest of Tier 1 is unlocked; other tiers locked', () => {
    const road = G.computeRoadmap(tiers, quests, {});
    assert.deepEqual(states(road, 'tier_1_camp'), { [Q1]: 'unlocked', [Q2]: 'locked', [BOSS]: 'locked' });
    assert.deepEqual(road.map(r => r.tier.id + ':' + r.state), ['tier_1_camp:unlocked', 'tier_2_frontier:locked', 'tier_3_citadel:locked', 'tier_4_endgame:locked']);
});

test('previous_quest condition needs min accuracy', () => {
    let road = G.computeRoadmap(tiers, quests, { [Q1]: done(0.4) });
    assert.equal(states(road, 'tier_1_camp')[Q2], 'locked');
    assert.match(road[0].quests[1].reason_vi, /Morning Routines/);
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(0.8) });
    assert.equal(states(road, 'tier_1_camp')[Q1], 'completed');
    assert.equal(states(road, 'tier_1_camp')[Q2], 'unlocked');
    assert.equal(states(road, 'tier_1_camp')[BOSS], 'locked');
});

test('Boss Fight unlocks after all required quests; passing it unlocks Tier 2', () => {
    let road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done() });
    assert.equal(states(road, 'tier_1_camp')[BOSS], 'unlocked');
    assert.equal(road[1].state, 'locked');
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done(), [BOSS]: done(0.5) });
    assert.equal(road[1].state, 'locked', 'boss below 70% does not open Tier 2');
    assert.match(road[1].reason_vi, /Boss Fight/);
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done(), [BOSS]: done(0.8) });
    assert.equal(road[0].state, 'completed');
    assert.equal(road[1].state, 'unlocked');
    assert.equal(road[2].state, 'locked');
});

test('canStartQuest respects locks; in_progress does not count as completed', () => {
    assert.equal(G.canStartQuest(Q1, tiers, quests, {}), true);
    assert.equal(G.canStartQuest(Q2, tiers, quests, { [Q1]: { status: 'in_progress', best_accuracy: 1 } }), false);
    assert.equal(G.canStartQuest('nope', tiers, quests, {}), false);
});

test('side quests are optional and do not block tier completion', () => {
    const side = { ...quests[0], id: 'side1', order: 9, is_side_quest: true, unlock_condition: { type: 'none' } };
    const all = [...quests, side];
    const road = G.computeRoadmap(tiers, all, { [Q1]: done(), [Q2]: done(), [BOSS]: done() });
    assert.equal(road[0].state, 'completed');
    assert.equal(states(road, 'tier_1_camp').side1, 'unlocked');
});
