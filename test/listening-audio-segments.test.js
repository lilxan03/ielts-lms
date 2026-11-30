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
        },
        play() {
            this.paused = false;
            return Promise.resolve();
        }
    };
}

function addCustomControlSupport(audio, cueLines = [
    { dataset: { karaokeStart: '10', karaokeWeight: '1' } },
    { dataset: { karaokeStart: '14', karaokeWeight: '1' } },
    { dataset: { karaokeStart: '18', karaokeWeight: '1' } }
]) {
    const classes = new Set();
    const createElement = tagName => {
        const elementListeners = new Map();
        return {
            tagName,
            children: [],
            attributes: {},
            disabled: false,
            addEventListener(name, listener) {
                const entries = elementListeners.get(name) || [];
                entries.push(listener);
                elementListeners.set(name, entries);
            },
            dispatch(name) {
                for (const listener of elementListeners.get(name) || []) listener();
            },
            append(...children) {
                this.children.push(...children);
            },
            setAttribute(name, value) {
                this.attributes[name] = value;
            },
            remove() {
                this.removed = true;
            }
        };
    };
    audio.controls = true;
    audio.ownerDocument = {
        createElement,
        querySelectorAll: () => cueLines
    };
    audio.parentNode = {
        children: [audio],
        insertBefore(element, before) {
            this.children.splice(this.children.indexOf(before), 0, element);
        }
    };
    audio.classList = {
        contains: name => classes.has(name),
        add: name => classes.add(name),
        remove: name => classes.delete(name)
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

test('segmented audio controls show and seek within the selected part only', () => {
    const audio = createAudio();
    audio.duration = 90;
    addCustomControlSupport(audio);

    setListeningAudioSegment(audio, 10, 20);

    const controls = audio.parentNode.children[0];
    const [previousButton, playButton, nextButton, progress, time] = controls.children;
    assert.equal(audio.controls, false);
    assert.equal(time.textContent, '0:00 / 0:10');
    assert.equal(previousButton.disabled, true);
    assert.equal(nextButton.disabled, false);

    nextButton.dispatch('click');
    assert.equal(audio.currentTime, 14);
    previousButton.dispatch('click');
    assert.equal(audio.currentTime, 10);

    progress.value = '4';
    progress.dispatch('input');
    assert.equal(audio.currentTime, 14);

    audio.currentTime = 16;
    audio.dispatch('timeupdate');
    assert.equal(progress.max, '10');
    assert.equal(progress.value, '6');
    assert.equal(time.textContent, '0:06 / 0:10');
    assert.equal(playButton.attributes['aria-label'], 'Pause audio part');

    setListeningAudioSegment(audio);
    assert.equal(audio.controls, true);
    assert.equal(controls.removed, true);
    assert.equal(audio.classList.contains('hidden'), false);
});

test('sentence navigation estimates cue positions when transcript timing is unavailable', () => {
    const audio = createAudio();
    audio.duration = 40;
    addCustomControlSupport(audio, [
        { dataset: { karaokeWeight: '1' } },
        { dataset: { karaokeWeight: '3' } }
    ]);

    setListeningAudioSegment(audio, 0, 40);

    const [, , nextButton] = audio.parentNode.children[0].children;
    nextButton.dispatch('click');
    assert.equal(audio.currentTime, 10);
});
