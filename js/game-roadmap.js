/* Game Roadmap (Phase 2): Tier/Quest path map + unlock states. Depends on js/game-engine.js (window.LMSGame). */
(function () {
    const STATE_META = {
        locked: { icon: '🔒', label: 'Locked', node: 'bg-slate-200 text-slate-400 border-slate-300 blur-[0.6px]', ring: '' },
        unlocked: { icon: '▶', label: 'Unlocked', node: 'bg-amber-400 text-slate-900 border-amber-500 shadow-lg animate-pulse', ring: 'ring-4 ring-amber-200' },
        completed: { icon: '✔', label: 'Completed', node: 'bg-emerald-500 text-white border-emerald-600 shadow', ring: '' }
    };
    const TIER_THEME = {
        1: 'from-emerald-600 to-teal-700',
        2: 'from-sky-600 to-blue-700',
        3: 'from-violet-600 to-indigo-700',
        4: 'from-rose-600 to-red-800'
    };

    let cache = { tiers: [], quests: [], progress: {} };

    function esc(value) {
        return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }

    async function loadGameData() {
        const db = window.db;
        const uid = window.auth && window.auth.currentUser && window.auth.currentUser.uid;
        const [tierSnap, questSnap] = await Promise.all([
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_tiers'))),
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_quests')))
        ]);
        const tiers = tierSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        const quests = questSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        const progress = {};
        if (uid) {
            const progSnap = await window.fsGetDocs(window.fsCollection(db, window.fPath('game_quest_progress'), uid, 'quests'));
            progSnap.docs.forEach(d => { progress[d.id] = d.data(); });
        }
        return { tiers, quests, progress };
    }

    function questNodeHtml(entry, tierOrder) {
        const { quest, state, reason_vi } = entry;
        const meta = STATE_META[state];
        const kind = quest.is_boss_fight ? 'Boss Fight' : quest.is_side_quest ? 'Side Quest' : 'Quest';
        const size = quest.is_boss_fight ? 'w-20 h-20 text-3xl' : 'w-14 h-14 text-xl';
        const shape = quest.is_boss_fight ? 'rounded-2xl rotate-3' : 'rounded-full';
        const tags = (quest.question_type_tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">${esc(t)}</span>`).join(' ');
        const disabled = state === 'locked';
        return `
        <button type="button" data-game-quest="${esc(quest.id)}" ${disabled ? 'aria-disabled="true"' : ''}
            class="group flex flex-col items-center gap-2 w-40 text-center ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:-translate-y-1 transition'}"
            title="${esc(disabled ? reason_vi : quest.title)}">
            <span class="flex items-center justify-center border-4 font-black ${size} ${shape} ${meta.node} ${meta.ring}">${meta.icon}</span>
            <span class="text-[10px] font-black uppercase tracking-widest ${quest.is_boss_fight ? 'text-rose-600' : quest.is_side_quest ? 'text-sky-600' : 'text-slate-500'}">${kind}</span>
            <span class="text-sm font-bold text-slate-800 leading-tight ${disabled ? 'blur-[0.8px]' : ''}">${esc(quest.title)}</span>
            <span class="flex flex-wrap justify-center gap-1">${tags}</span>
            ${disabled && reason_vi ? `<span class="text-[11px] text-slate-500 leading-snug">${esc(reason_vi)}</span>` : ''}
        </button>`;
    }

    function tierHtml(entry) {
        const { tier, state, reason_vi, quests } = entry;
        const meta = STATE_META[state];
        const band = tier.band_range ? `Band ${tier.band_range[0]}${tier.band_range[1] ? '–' + tier.band_range[1] : '+'}` : '';
        const done = quests.filter(q => q.state === 'completed').length;
        const nodes = quests.map(q => questNodeHtml(q, tier.order)).join('<div class="hidden sm:block h-1 w-8 bg-slate-300 rounded self-center mt-[-3rem]"></div>');
        return `
        <section class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${state === 'locked' ? 'opacity-90' : ''}" data-game-tier="${esc(tier.id)}" data-state="${state}">
            <header class="bg-gradient-to-r ${TIER_THEME[tier.order] || TIER_THEME[1]} text-white p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p class="text-[10px] font-black uppercase tracking-widest text-white/70">Tier ${esc(tier.order)} · ${esc(band)}</p>
                    <h3 class="text-xl font-black">${esc(tier.name)}</h3>
                </div>
                <div class="text-right text-xs font-bold">
                    <span class="px-2 py-1 rounded-full bg-white/20">${meta.icon} ${meta.label}</span>
                    ${state !== 'locked' ? `<p class="mt-1 text-white/80">${done}/${quests.length} Quest</p>` : ''}
                </div>
            </header>
            <div class="p-5 ${state === 'locked' ? 'blur-[1.5px] select-none' : ''}">
                ${state === 'locked' ? `<p class="mb-4 text-sm font-bold text-slate-600">🔒 Cần: ${esc(reason_vi)}</p>` : ''}
                ${quests.length
                    ? `<div class="flex flex-wrap justify-center gap-y-6 gap-x-2">${nodes}</div>`
                    : '<p class="text-sm text-slate-500 text-center py-6">Chưa có Quest trong Tier này.</p>'}
            </div>
        </section>`;
    }

    function render() {
        const body = document.getElementById('game-roadmap-body');
        if (!body || !window.LMSGame) return;
        const road = window.LMSGame.computeRoadmap(cache.tiers, cache.quests, cache.progress);
        body.innerHTML = road.length
            ? road.map(tierHtml).join('')
            : '<p class="text-center text-slate-500 py-10">Chưa có dữ liệu Game Roadmap.</p>';
    }

    function setPanelVisible(visible) {
        document.getElementById('game-roadmap-panel')?.classList.toggle('hidden', !visible);
    }

    window.openGameRoadmap = async function () {
        setPanelVisible(true);
        const body = document.getElementById('game-roadmap-body');
        if (body) body.innerHTML = '<p class="text-center text-slate-500 py-10">Đang tải bản đồ...</p>';
        try {
            cache = await loadGameData();
            render();
        } catch (error) {
            console.error('Game roadmap failed to load', error);
            if (body) body.innerHTML = '<p class="text-center text-red-600 py-10 font-bold">Không tải được Game Roadmap. Vui lòng thử lại.</p>';
        }
    };

    window.closeGameRoadmap = function () { setPanelVisible(false); };

    document.addEventListener('click', event => {
        const node = event.target.closest('[data-game-quest]');
        if (!node || node.getAttribute('aria-disabled') === 'true') return;
        const questId = node.dataset.gameQuest;
        if (!window.LMSGame.canStartQuest(questId, cache.tiers, cache.quests, cache.progress)) return;
        if (typeof window.openGameQuest === 'function') window.openGameQuest(questId);
        else {
            const hint = document.getElementById('game-roadmap-hint');
            if (hint) hint.textContent = 'Quest Runner sẽ có trong Phase 3.';
        }
    });
})();
