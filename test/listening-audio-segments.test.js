const assert = require('node:assert/strict');
const test = require('node:test');
const setListeningAudioSegment = require('../js/listening-audio-segments.js');

function createAudio({ currentTime = 0, readyState = 1 } = {}) {
    const listeners = new Map();
    return {
        currentTime,
        readyState,
        paused: false,
        pauseCount: 0,
        addEventListener(name, listener, options) {
            const entries = listeners.get(name) || [];
            entries.push({ listener, once: options?.once });
            listeners.set(name, entries);
        },
        dispatch(name) {
            const entries = listeners.get(name) || [];
            for (const entry of [...entries]) {
                entry.listener();
                if (entry.once) listeners.set(name, (listeners.get(name) || []).filter(item => item !== entry));
            }
        },
        pause() {
            this.paused = true;
            this.pauseCount++;
        }
    };
}

test('switching a full-track audio to another part seeks to its start', () => {
    const audio = createAudio({ currentTime: 12 });

    setListeningAudioSegment(audio, 100, 200);

    assert.equal(audio.currentTime, 100);
    assert.deepEqual(audio.listeningAudioSegment, { start: 100, end: 200 });

    audio.currentTime = 150;
    setListeningAudioSegment(audio, 0, 100);
    assert.equal(audio.currentTime, 0);
});

test('a segment clamps seeking and pauses at its end', () => {
    const audio = createAudio();
    setListeningAudioSegment(audio, 10, 20);

    audio.currentTime = 5;
    audio.dispatch('seeking');
    assert.equal(audio.currentTime, 10);

    audio.currentTime = 21;
    audio.dispatch('seeking');
    assert.equal(audio.currentTime, 20);

    audio.currentTime = 20;
    audio.dispatch('timeupdate');
    assert.equal(audio.paused, true);
    assert.equal(audio.pauseCount, 1);
    assert.equal(audio.currentTime, 20);
});

test('segment boundaries are applied after metadata loads and can be cleared', () => {
    const audio = createAudio({ currentTime: 35, readyState: 0 });
    setListeningAudioSegment(audio, 40, 60);
    setListeningAudioSegment(audio, 70, 90);

    audio.readyState = 1;
    audio.dispatch('loadedmetadata');
    assert.equal(audio.currentTime, 70);

    setListeningAudioSegment(audio, undefined, undefined);
    audio.currentTime = 120;
    audio.dispatch('seeking');
    audio.dispatch('timeupdate');
    assert.equal(audio.currentTime, 120);
    assert.equal(audio.pauseCount, 0);
});

test('the final part can play to the natural end of the source audio', () => {
    const audio = createAudio({ currentTime: 150 });
    setListeningAudioSegment(audio, 100);

    assert.deepEqual(audio.listeningAudioSegment, { start: 100, end: null });
    assert.equal(audio.currentTime, 100);

    audio.currentTime = 500;
    audio.dispatch('seeking');
    audio.dispatch('timeupdate');
    assert.equal(audio.currentTime, 500);
    assert.equal(audio.pauseCount, 0);
});
