(function(root) {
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

        if (!hasSegment) return;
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
