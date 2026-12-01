const test = require('node:test');
const assert = require('node:assert/strict');
const syllabus = require('../js/syllabus-data.js');
const game = require('../js/game-engine.js');
const exerciseBank = require('../js/exercise-bank.js');

test('exercise bank builds 108 session exercises with briefing, crafting, and combat payloads', () => {
    const items = exerciseBank.buildSessionExercises(syllabus, game, []);
    assert.equal(items.length, 108);
    const first = items.find(x => x.quest_id === 'foundation_m1_b1');
    assert.ok(first);
    assert.equal(first.alignment_status, 'supplementary');
    assert.ok(first.briefing.questions.length > 0);
    assert.ok(first.crafting.steps.length > 0);
    assert.ok(first.combat.prompt);
});

test('exercise bank filters by course, skill, alignment, and merges custom teacher exercises', () => {
    const custom = [{
        id: 'ex_custom_1',
        course: 'intensive',
        skill: 'writing',
        session_label: 'Buổi 13',
        title: 'Custom 3D Map Drill',
        alignment_status: 'supplementary',
        combat: { prompt: 'Describe the 3D map changes.' }
    }];
    const items = exerciseBank.buildSessionExercises(syllabus, game, custom);
    assert.equal(items.length, 109);

    const suppB2 = exerciseBank.filterExercises(items, {
        course: 'intensive',
        skill: 'writing',
        alignment: 'supplementary',
        query: '3D'
    });
    assert.ok(suppB2.length >= 2);
    assert.ok(suppB2.some(x => x.is_custom === true && x.title === 'Custom 3D Map Drill'));
});
