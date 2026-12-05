const assert = require('node:assert/strict');
const test = require('node:test');

const efe = require('../js/english-for-everyone.js');

test('EFE_UNITS contains all 14 units (Unit 01 to Unit 14) with theory and exercises', () => {
    assert.equal(efe.EFE_UNITS.length, 14);
    efe.EFE_UNITS.forEach((unit, index) => {
        assert.equal(unit.unitNumber, index + 1);
        assert.ok(unit.title.length > 0);
        assert.ok(unit.titleVi.length > 0);
        assert.ok(unit.theory && unit.theory.summaryVi.length > 0);
        assert.ok(Array.isArray(unit.theory.keyPoints) && unit.theory.keyPoints.length > 0);
        assert.ok(Array.isArray(unit.exercises) && unit.exercises.length >= 4);
    });
});

test('gradeUnit checks fill-in-the-blank and multiple-choice answers accurately', () => {
    const result = efe.gradeUnit('efe-unit-01', {
        'u1-q1': "i'm",
        'u1-q2': "name’s",
        'u1-q3': "Hi! I'm Maria.",
        'u1-q4': 'How do you spell your last name?',
        'u1-q5': 'MY'
    });
    assert.equal(result.total, 5);
    assert.equal(result.correct, 5);
    assert.equal(result.pct, 100);

    const partial = efe.gradeUnit('efe-unit-13', {
        'u13-q1': 'starts',
        'u13-q2': 'watch',
        'u13-q3': 'goes',
        'u13-q4': 'They have breakfast at 7:30.',
        'u13-q5': 'washes'
    });
    assert.equal(partial.total, 5);
    assert.equal(partial.correct, 4);
    assert.equal(partial.pct, 80);
});

test('buildTestBankEntry converts any EFE unit into a valid TEST_BANK entry under english-for-everyone module', () => {
    const unit14 = efe.EFE_UNITS[13];
    const entry = efe.buildTestBankEntry(unit14);
    assert.equal(entry.id, 't_efe-unit-14');
    assert.equal(entry.module, 'english-for-everyone');
    assert.ok(Array.isArray(entry.topics) && entry.topics.includes('English for Everyone'));
    assert.equal(entry.parts.length, 1);
    assert.ok(entry.parts[0].text.includes('Describing your week'));
    assert.equal(entry.parts[0].questions.length, unit14.exercises.length);
});
