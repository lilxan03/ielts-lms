(function(root) {
    function formatTime(seconds) {
        const total = Math.max(0, Math.floor(Number(seconds) || 0));
        const minutes = Math.floor(total / 60);
        const remainingSeconds = total % 60;
        return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
    }

    function getSegmentDuration(audio, segment) {
        if (segment.end !== null) return segment.end - segment.start;
        return Number.isFinite(audio.duration) ? Math.max(0, audio.duration - segment.start) : 0;
    }

    function createSegmentControls(audio) {
        if (!audio.controls || !audio.ownerDocument || !audio.parentNode) return null;

        const document = audio.ownerDocument;
        const controls = document.createElement('div');
        controls.className = 'w-full min-w-0 flex flex-1 items-center gap-2';

        const playButton = document.createElement('button');
        playButton.type = 'button';
        playButton.className = 'shrink-0 rounded px-2 py-1 text-slate-700 hover:bg-slate-100';
        playButton.setAttribute('aria-label', 'Play audio part');
        playButton.textContent = '▶';

        const progress = document.createElement('input');
        progress.type = 'range';
        progress.min = '0';
        progress.max = '0';
        progress.step = '0.1';
        progress.value = '0';
        progress.className = 'min-w-0 flex-1 accent-blue-600';
        progress.setAttribute('aria-label', 'Audio part progress');

        const time = document.createElement('span');
        time.className = 'shrink-0 font-mono text-xs text-slate-700';
        time.textContent = '0:00 / 0:00';

        controls.append(playButton, progress, time);
        audio.parentNode.insertBefore(controls, audio);
        audio.controls = false;
        audio.listeningAudioSegmentWasHidden = audio.classList.contains('hidden');
        audio.classList.add('hidden');

        const update = () => {
            const segment = audio.listeningAudioSegment;
            if (!segment) return;
            const duration = getSegmentDuration(audio, segment);
            const elapsed = Math.min(duration, Math.max(0, audio.currentTime - segment.start));
            progress.max = String(duration);
            progress.value = String(elapsed);
            time.textContent = `${formatTime(elapsed)} / ${formatTime(duration)}`;
            playButton.textContent = audio.paused ? '▶' : '❚❚';
            playButton.setAttribute('aria-label', audio.paused ? 'Play audio part' : 'Pause audio part');
        };

        playButton.addEventListener('click', () => {
            if (audio.paused) {
                const result = audio.play();
                if (result && typeof result.catch === 'function') {
                    result.catch(error => {
                        console.error('Could not play Listening audio part:', error);
                        root.showToast?.('Audio playback failed', 'Please try playing this part again.', 'error');
                    });
                }
            } else {
                audio.pause();
            }
        });
        progress.addEventListener('input', () => {
            const segment = audio.listeningAudioSegment;
            if (segment) audio.currentTime = segment.start + Number(progress.value);
        });
        ['durationchange', 'loadedmetadata', 'timeupdate', 'play', 'pause', 'ended'].forEach(eventName => {
            audio.addEventListener(eventName, update);
        });
        audio.listeningAudioSegmentControls = controls;
        audio.listeningAudioSegmentControlsUpdate = update;
        return controls;
    }

    function removeSegmentControls(audio) {
        const controls = audio.listeningAudioSegmentControls;
        if (!controls) return;
        controls.remove();
        audio.listeningAudioSegmentControls = null;
        audio.listeningAudioSegmentControlsUpdate = null;
        audio.controls = audio.listeningAudioHadNativeControls;
        if (!audio.listeningAudioSegmentWasHidden) audio.classList.remove('hidden');
        audio.listeningAudioSegmentWasHidden = null;
    }

    function setListeningAudioSegment(audio, startSeconds, endSeconds) {
        if (!audio || typeof audio.addEventListener !== 'function') return;

        const start = Number(startSeconds);
        const end = Number(endSeconds);
        const hasStart = startSeconds !== undefined
            && startSeconds !== null
            && startSeconds !== ''
            && Number.isFinite(start)
            && start >= 0;
        const openEnded = endSeconds === undefined || endSeconds === null;
        const hasEnd = endSeconds !== ''
            && Number.isFinite(end)
            && end > start;
        const hasSegment = hasStart && (openEnded || hasEnd);
        audio.listeningAudioSegment = hasSegment ? { start, end: openEnded ? null : end } : null;

        if (!hasSegment) {
            removeSegmentControls(audio);
            return;
        }

        if (audio.listeningAudioHadNativeControls === undefined) {
            audio.listeningAudioHadNativeControls = audio.controls;
        }
        if (!audio.listeningAudioSegmentControls) createSegmentControls(audio);
        audio.listeningAudioSegmentControlsUpdate?.();

        if (!audio.listeningAudioSegmentListenersAttached) {
            audio.addEventListener('timeupdate', () => {
                const segment = audio.listeningAudioSegment;
                if (!segment || segment.end === null || audio.currentTime < segment.end) return;
                audio.pause();
                audio.currentTime = segment.end;
            });
            audio.addEventListener('seeking', () => {
                const segment = audio.listeningAudioSegment;
                if (!segment) return;
                if (audio.currentTime < segment.start) audio.currentTime = segment.start;
                else if (segment.end !== null && audio.currentTime > segment.end) audio.currentTime = segment.end;
            });
            audio.listeningAudioSegmentListenersAttached = true;
        }

        const seekToSegmentStart = () => {
            const segment = audio.listeningAudioSegment;
            if (segment) audio.currentTime = segment.start;
        };
        if (audio.readyState >= 1) seekToSegmentStart();
        else audio.addEventListener('loadedmetadata', seekToSegmentStart, { once: true });
    }

    root.setListeningAudioSegment = setListeningAudioSegment;
    if (typeof module !== 'undefined' && module.exports) {
        module.exports = setListeningAudioSegment;
    }
})(typeof window !== 'undefined' ? window : globalThis);
