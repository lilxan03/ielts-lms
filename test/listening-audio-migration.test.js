const assert = require('node:assert/strict');
const test = require('node:test');
const { SEGMENT_STARTS, buildSegmentedParts } = require('../scripts/migrate-listening-audio-segments.js');

test('all targeted Listening tests have four increasing segment start times', () => {
    assert.equal(Object.keys(SEGMENT_STARTS).length, 31);
    for (const [id, starts] of Object.entries(SEGMENT_STARTS)) {
        assert.equal(starts.length, 4, id);
        assert.equal(starts[0], 0, id);
        assert.ok(starts.every((value, index) => Number.isFinite(value)
            && (index === 0 || value > starts[index - 1])), id);
    }
});

test('segment migration preserves part content and makes the last segment open-ended', () => {
    const sourceParts = Array.from({ length: 4 }, (_, index) => ({
        title: `Part ${index + 1}`,
        audioUrl: 'https://example.test/full-track.mp3',
        questions: [{ ids: [index + 1] }],
        audioEndSeconds: 9999
    }));

    const parts = buildSegmentedParts('orig_vol3_listening_test1', sourceParts);
    const starts = SEGMENT_STARTS.orig_vol3_listening_test1;

    assert.deepEqual(parts.map(part => part.audioStartSeconds), starts);
    assert.deepEqual(parts.map(part => part.audioEndSeconds), [starts[1], starts[2], starts[3], undefined]);
    assert.deepEqual(parts.map(part => part.questions), sourceParts.map(part => part.questions));
    assert.ok(parts.every(part => part.audioUrl === sourceParts[0].audioUrl));
});

test('segment migration rejects incomplete parts and non-shared audio sources', () => {
    const parts = Array.from({ length: 4 }, () => ({
        audioUrl: 'https://example.test/full-track.mp3',
        questions: []
    }));

    assert.throws(() => buildSegmentedParts('orig_vol3_listening_test1', parts.slice(0, 3)), /Expected four/);
    assert.throws(() => buildSegmentedParts('orig_vol3_listening_test1', [
        ...parts.slice(0, 3),
        { ...parts[3], audioUrl: 'https://example.test/other-track.mp3' }
    ]), /one shared/);
});
