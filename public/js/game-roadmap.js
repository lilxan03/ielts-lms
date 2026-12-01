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
        3: 'from-amber-500 via-orange-600 to-rose-700',
        4: 'from-violet-600 to-purple-800'
    };
    const MASTERY_THEME = {
        1: 'from-indigo-800 via-blue-900 to-slate-900',
        2: 'from-purple-800 via-violet-900 to-indigo-950',
        3: 'from-slate-950 via-amber-700 to-yellow-600'
    };

    let cache = { tiers: [], quests: [], progress: {}, skills: {}, vocab: [], submissions: [], bankSubs: [], allSubmissions: [], uid: '' };
    let viewMode = 'map'; // 'map' | 'syllabus'
    let activeCourse = 'foundation'; // 'foundation' | 'intensive' | 'mastery' | 'all'
    const ROADMAP_BANK_SUGGESTIONS = 4;
    let roadmapBankMatches = new Map();

    const getTestBank = () => (typeof TEST_BANK !== 'undefined' && Array.isArray(TEST_BANK) ? TEST_BANK : (window.TEST_BANK || []));
    const getSubmissions = () => (typeof SUBMISSIONS !== 'undefined' && Array.isArray(SUBMISSIONS) ? SUBMISSIONS : (window.SUBMISSIONS || []));
    const getCurrentUser = () => (typeof currentUser !== 'undefined' ? currentUser : (window.currentUser || null));

    function prepareRoadmapBankMatches(quests) {
        const usageCounts = new Map();
        const matchesByQuest = new Map();
        const bank = getTestBank();
        quests.forEach(quest => {
            const matches = window.LMSGame.matchBankTestsForQuest(quest, bank, ROADMAP_BANK_SUGGESTIONS, usageCounts);
            matchesByQuest.set(quest.id, matches);
            matches.forEach(match => usageCounts.set(match.id, (usageCounts.get(match.id) || 0) + 1));
        });
        roadmapBankMatches = matchesByQuest;
    }

    function getRoadmapBankMatches(quest) {
        return roadmapBankMatches.get(quest.id)
            || window.LMSGame.matchBankTestsForQuest(quest, getTestBank(), ROADMAP_BANK_SUGGESTIONS);
    }

    function esc(value) {
        return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }

    function cleanBankLabel(value) {
        return typeof window.cleanTestBankLabel === 'function'
            ? window.cleanTestBankLabel(value)
            : String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    }

    async function loadGameData() {
        const db = window.db;
        const uid = window.isAdminStudentDemo && window.adminStudentDemoUid
            ? window.adminStudentDemoUid
            : window.auth && window.auth.currentUser && window.auth.currentUser.uid;
        const [tierSnap, questSnap] = await Promise.all([
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_tiers'))),
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_quests')))
        ]);
        const sylData = typeof SYLLABUS_DATA !== 'undefined' ? SYLLABUS_DATA : window.SYLLABUS_DATA;
        const fromSyl = sylData && window.LMSGame && typeof window.LMSGame.buildCurriculumFromSyllabus === 'function'
            ? window.LMSGame.buildCurriculumFromSyllabus(sylData)
            : { tiers: [], quests: [] };

        let tiers = fromSyl.tiers.length ? fromSyl.tiers : tierSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        let quests = [...fromSyl.quests];
        const customQuests = questSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        // Merge any custom teacher-created quests that aren't the old mock placeholders
        customQuests.forEach(cq => {
            if (fromSyl.quests.length && ['camp_q1_daily_routine_tfng', 'camp_q2_home_life_headings', 'camp_boss_daily_life'].includes(cq.id)) return;
            const idx = quests.findIndex(q => q.id === cq.id);
            if (idx >= 0) quests[idx] = cq; else quests.push(cq);
        });
        const progress = {};
        const skills = {};
        const vocab = [];
        const submissions = [];
        if (uid) {
            const subQuery = window.fsQuery(
                window.fsCollection(db, window.fPath('game_submissions')),
                window.fsWhere('uid', '==', uid)
            );
            const [progSnap, skillSnap, vocabSnap, subSnap] = await Promise.all([
                window.fsGetDocs(window.fsCollection(db, window.fPath('game_quest_progress'), uid, 'quests')),
                window.fsGetDocs(window.fsCollection(db, window.fPath('game_skill_progress'), uid, 'skills')),
                window.fsGetDocs(window.fsCollection(db, window.fPath('game_vocab_bank'), uid, 'items')),
                window.fsGetDocs(subQuery)
            ]);
            progSnap.docs.forEach(d => { progress[d.id] = d.data(); });
            skillSnap.docs.forEach(d => { skills[d.id] = d.data(); });
            vocabSnap.docs.forEach(d => vocab.push({ id: d.id, ...d.data() }));
            subSnap.docs.forEach(d => {
                const sub = { id: d.id, ...d.data() };
                submissions.push(sub);
                if (sub.quest_id) {
                    const quest = quests.find(item => item.id === sub.quest_id);
                    const requiresApproval = window.LMSGame.questRequiresHumanAssessment(quest);
                    const requiresOutputEvidence = window.LMSGame.questRequiresOutputEvidence(quest);
                    const formativeOutputSubmitted = requiresOutputEvidence && !requiresApproval && sub.status === 'submitted';
                    if ((sub.status === 'completed' && (!requiresApproval || sub.teacher_approved === true)) || formativeOutputSubmitted) {
                        progress[sub.quest_id] = {
                            ...(progress[sub.quest_id] || {}),
                            status: 'completed',
                            combat_submitted: true,
                            teacher_approved: requiresApproval,
                            band: sub.band ?? null
                        };
                    } else if (requiresApproval || sub.status === 'revive_requested') {
                        progress[sub.quest_id] = { ...(progress[sub.quest_id] || {}), status: 'in_progress', combat_submitted: false };
                    }
                }
            });
        }
        const curUser = getCurrentUser();
        const myUsername = curUser && curUser.user;
        const allSubs = getSubmissions();
        const bankSubs = myUsername ? allSubs.filter(s => s.student === myUsername) : [];
        const mergedProgress = window.LMSGame && typeof window.LMSGame.mergeBankSubmissionsIntoProgress === 'function'
            ? window.LMSGame.mergeBankSubmissionsIntoProgress(quests, getTestBank(), bankSubs, progress)
            : progress;
        let allSubmissions = [...submissions];
        try {
            const allSubSnap = await window.fsGetDocs(window.fsCollection(db, window.fPath('game_submissions')));
            allSubmissions = allSubSnap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (err) {
            console.warn('Weekly leaderboard submissions fallback:', err && err.message ? err.message : err);
        }
        return { tiers, quests, progress: mergedProgress, skills, vocab, submissions, bankSubs, allSubmissions, uid: uid || '' };
    }

    const QT_LABEL = {
        tfng: 'True / False / Not Given', matching_headings: 'Matching Headings',
        task2_opinion: 'Task 2 · Opinion', task2_discussion: 'Task 2 · Discussion'
    };
    const SKILL_META = { reading: '📖 Reading', listening: '🎧 Listening', writing: '✍️ Writing', speaking: '🎤 Speaking' };

    function qaBlockReason(quest) {
        return '';
    }

    function streakBannerHtml() {
        const G = window.LMSGame;
        if (!G || typeof G.computeStreak !== 'function') return '';
        const curUser = getCurrentUser();
        const shield = G.checkStreakShield(curUser);
        const activity = [
            ...(cache.submissions || []),
            ...Object.values(cache.progress || {}),
            ...(cache.bankSubs || [])
        ];
        const st = G.computeStreak(activity, { hasShield: shield.hasShield });
        const shieldBadge = st.shieldUsed
            ? '<span class="px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 text-xs font-black">🛡️ Shield đã cứu chuỗi</span>'
            : st.shieldActive
                ? `<span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">🛡️ Streak Shield (${shield.count})</span>`
                : '<span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-bold">🛡️ Chưa có Shield</span>';
        const nextNote = st.nextMilestone
            ? `Mốc tiếp theo: ${st.nextMilestone.days} ngày (+${st.nextMilestone.gems} 💎)`
            : 'Đã đạt toàn bộ mốc Streak!';
        return `<section class="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-rose-50 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3" aria-label="Learning Streak">
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center text-2xl shadow">🔥</div>
                <div>
                    <p class="text-sm font-black text-slate-900">${st.current} ngày liên tiếp <span class="text-xs font-bold text-slate-500 ml-1">· Kỷ lục: ${st.longest} ngày</span></p>
                    <p class="text-xs text-slate-600 mt-0.5">${st.activeToday ? '✅ Hôm nay đã giữ chuỗi!' : '⚡ Hoàn thành 1 Quest hoặc đề hôm nay để giữ chuỗi.'} · ${esc(nextNote)}</p>
                </div>
            </div>
            <div class="flex items-center gap-2">${shieldBadge}</div>
        </section>`;
    }

    function skillEvidenceHtml() {
        const G = window.LMSGame;
        if (!G || typeof G.buildSkillEvidenceReport !== 'function') return '';
        const report = G.buildSkillEvidenceReport(getTestBank(), cache.bankSubs, cache.submissions, cache.quests);
        const criteriaLabels = {
            task_response: 'Task Response',
            coherence_cohesion: 'Coherence & Cohesion',
            lexical_resource: 'Lexical Resource',
            grammatical_range_accuracy: 'Grammar',
            fluency_coherence: 'Fluency & Coherence',
            pronunciation: 'Pronunciation'
        };
        const cards = report.map(item => {
            if (item.missing) return `<article class="p-3 rounded-xl bg-slate-50 border border-slate-200"><p class="font-black">${SKILL_META[item.skill]}</p><p class="mt-1 text-xs text-slate-500">Chưa có minh chứng được ghi nhận.</p></article>`;
            const score = item.kind === 'teacher_rubric'
                ? `Band ${Number(item.band).toFixed(1)} · rubric bài được chấm`
                : item.kind === 'estimated_band'
                    ? `Band ước tính ${Number(item.band).toFixed(1)} · tự luyện`
                    : `Điểm thô: ${esc(item.score || 'đã nộp')} · chưa quy đổi band`;
            const baseline = item.evidence_count > 1 && item.first.band != null
                ? `<p class="text-[11px] text-slate-500">Ban đầu Band ${Number(item.first.band).toFixed(1)} → gần nhất Band ${Number(item.band).toFixed(1)} · ${item.evidence_count} lượt</p>`
                : `<p class="text-[11px] text-slate-500">${item.evidence_count} lượt có minh chứng</p>`;
            const rubric = item.rubric
                ? `<ul class="mt-2 text-[11px] text-slate-600">${Object.entries(item.rubric).map(([key, value]) => `<li>${esc(criteriaLabels[key] || key)}: Band ${esc(value)}</li>`).join('')}</ul>`
                : '';
            return `<article class="p-3 rounded-xl bg-white border border-slate-200"><p class="font-black">${SKILL_META[item.skill]}</p><p class="mt-1 text-sm font-bold text-indigo-800">${score}</p>${baseline}<p class="text-xs text-slate-600">${esc(item.title)}${item.date ? ` · ${esc(item.date)}` : ''}</p>${rubric}</article>`;
        }).join('');
        return `<section class="rounded-2xl border border-indigo-200 bg-white p-4 shadow-sm" aria-label="Bằng chứng tiến độ theo bốn kỹ năng">
            <p class="text-[10px] font-black uppercase tracking-widest text-indigo-600">📊 Bằng chứng tiến độ · 4 kỹ năng</p>
            <p class="mb-3 text-xs text-slate-600">Không suy đoán Overall Band. Reading/Listening hiển thị band ước tính từ bài luyện; Writing/Speaking hiển thị rubric của bài được giáo viên chấm, không đại diện cho toàn kỹ năng. Điểm giữa các đề khác nhau không hoàn toàn so sánh trực tiếp.</p>
            <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-2">${cards}</div>
        </section>`;
    }

    function leaderboardHtml() {
        const G = window.LMSGame;
        if (!G || typeof G.computeWeeklyLeaderboard !== 'function') return '';
        const users = typeof USERS !== 'undefined' && Array.isArray(USERS) ? USERS : (window.USERS || []);
        const rows = G.computeWeeklyLeaderboard(users, cache.allSubmissions || [], Date.now(), 6, cache.uid);
        const rankIcon = r => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `#${r}`);
        const listHtml = rows.length
            ? rows.map(r => `<li class="flex items-center justify-between px-3 py-2 rounded-xl border ${r.isCurrentUser ? 'bg-indigo-50 border-indigo-300' : 'bg-slate-50 border-slate-100'}">
                <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-6 text-center font-black text-sm">${rankIcon(r.rank)}</span>
                    <span class="font-bold text-sm text-slate-800 truncate">${esc(r.displayName)}${r.isCurrentUser ? ' <span class="text-[10px] font-black text-indigo-600">(Bạn)</span>' : ''}</span>
                </div>
                <span class="text-xs font-black text-amber-600 shrink-0">${r.weeklyXp} XP</span>
            </li>`).join('')
            : '<p class="text-sm text-slate-500">Chưa có dữ liệu XP tuần này.</p>';
        return `<section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Weekly XP Leaderboard">
            <div class="flex items-center justify-between mb-3">
                <h3 class="font-black text-slate-900">🏆 Bảng xếp hạng XP Tuần</h3>
                <span class="text-[10px] font-bold uppercase tracking-widest text-slate-400">Tuần này</span>
            </div>
            <ul class="space-y-1.5">${listHtml}</ul>
        </section>`;
    }

    function skillTreeHtml() {
        // Every question type that appears in a quest (so locked ones show Lv.1) + anything already earned.
        const rows = {};
        cache.quests.forEach(q => {
            const b = q.stages && q.stages.BRIEFING;
            const c = q.stages && q.stages.COMBAT;
            if (b) rows[b.question_type] = rows[b.question_type] || { skill: b.skill };
            if (c) rows[c.task] = rows[c.task] || { skill: c.skill };
        });
        Object.entries(cache.skills || {}).forEach(([type, data]) => { rows[type] = { skill: data.skill, data }; });
        const bySkill = {};
        Object.entries(rows).forEach(([type, row]) => {
            const data = (cache.skills || {})[type];
            (bySkill[row.skill] = bySkill[row.skill] || []).push({ type, data });
        });
        const html = Object.keys(SKILL_META).filter(s => bySkill[s]).map(skill => `
            <div>
                <p class="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">${SKILL_META[skill]}</p>
                ${bySkill[skill].map(({ type, data }) => {
                    const lp = window.LMSGame.levelProgress(data ? data.xp : 0);
                    const acc = data && data.total ? ` · ${Math.round((data.accuracy || 0) * 100)}%` : '';
                    return `<div class="mb-2">
                        <div class="flex justify-between text-xs font-bold text-slate-700"><span>${esc(QT_LABEL[type] || type)}</span><span>Lv. ${lp.level}${acc}</span></div>
                        <div class="h-2.5 rounded-full bg-slate-200 overflow-hidden" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${lp.pct}"><div class="h-full bg-gradient-to-r from-amber-400 to-orange-500" style="width:${lp.pct}%"></div></div>
                        <p class="text-[10px] text-slate-400">${lp.next ? `${lp.current}/${lp.next} XP` : `${lp.current} XP · MAX`}</p>
                    </div>`;
                }).join('')}
            </div>`).join('');
        return `<section class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Skill Tree">
            <h3 class="font-black text-slate-900 mb-3">🌳 Skill Tree</h3>
            <div class="grid sm:grid-cols-2 gap-x-6">${html || '<p class="text-sm text-slate-500">Hoàn thành Quest đầu tiên để bắt đầu.</p>'}</div>
        </section>`;
    }

    function reviveInboxHtml() {
        const revives = (cache.submissions || []).filter(s => s.status === 'revive_requested');
        if (!revives.length) return '';
        const items = revives.map(sub => {
            const q = cache.quests.find(x => x.id === sub.quest_id);
            const title = q ? q.title : sub.quest_id;
            return `<li class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-white border border-orange-200">
                <div>
                    <p class="font-black text-slate-900 text-sm">🩹 ${esc(title)} <span class="text-xs font-bold text-orange-700">(Attempt #${esc(sub.attempt_number || 1)})</span></p>
                    <p class="text-xs text-slate-600 mt-1">${esc(sub.teacher_feedback || 'Giáo viên yêu cầu chỉnh sửa và nộp lại bài.')}</p>
                </div>
                <button type="button" data-revive-quest="${esc(sub.quest_id)}" class="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black shrink-0">🔄 Sửa bài ngay</button>
            </li>`;
        }).join('');
        return `<section class="rounded-2xl border-2 border-orange-300 bg-orange-50 p-4 shadow-sm" aria-label="Revive Inbox">
            <h3 class="font-black text-orange-900 mb-2">🩹 Revive Inbox (${revives.length} bài cần sửa)</h3>
            <ul class="space-y-2">${items}</ul>
        </section>`;
    }

    function vocabBankHtml() {
        const items = cache.vocab || [];
        return `<details class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <summary class="font-black text-slate-900 cursor-pointer">💎 Vocab Bank (${items.length})</summary>
            <ul class="mt-3 grid sm:grid-cols-2 gap-2">${items.length
                ? items.map(i => `<li class="p-2 rounded-lg bg-amber-50 border border-amber-200 text-sm"><strong>${esc(i.text)}</strong>${i.note ? `<span class="block text-xs text-slate-500">${esc(i.note)}</span>` : ''}</li>`).join('')
                : '<li class="text-sm text-slate-500">Chưa có Loot. Lưu Loot trong Stage Briefing.</li>'}</ul>
        </details>`;
    }

    function questNodeHtml(entry, tierOrder) {
        const { quest, state, mastery, auto_cleared, reason_vi } = entry;
        const qaReason = state === 'completed' || auto_cleared ? '' : qaBlockReason(quest);
        const meta = STATE_META[state];
        const kind = quest.is_boss_fight ? 'Boss Fight' : quest.is_side_quest ? 'Side Quest' : 'Quest';
        const session = (quest.syllabus && (quest.syllabus.level_label || quest.syllabus.session_label))
            ? `${quest.syllabus.level_label || quest.syllabus.session_label} · `
            : '';
        const prog = cache.progress[quest.id];
        const bankPct = prog && prog.bank_attempts ? Math.round((prog.bank_accuracy || 0) * 100) : null;
        const reward = window.LMSGame && typeof window.LMSGame.getQuestGemReward === 'function' ? window.LMSGame.getQuestGemReward(quest, prog) : { total: quest.is_boss_fight ? 50 : 15, isMilestone: false };
        const gemBadge = `<span class="px-2 py-0.5 rounded-full ${state === 'completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-sky-50 text-sky-700 border border-sky-200'} text-[10px] font-black">${state === 'completed' ? '✔ ' : '+'}${reward.total} 💎</span>`;
        const chestBadge = reward.isMilestone ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black">🎁 Rương mốc</span>' : '';
        const ts = quest.syllabus && quest.syllabus.textbook_session;
        const bookBadge = ts
            ? (ts.alignment_status === 'supplementary'
                ? `<span class="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 text-[10px] font-black" title="${esc(ts.recommended_material || ts.alignment_note)}">📚 Sách bổ trợ</span>`
                : `<span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-bold" title="${esc(ts.assignment)}">📖 ${esc((ts.unit_label || '').split('·')[0].trim())}</span>`)
            : '';
        const autoBadge = auto_cleared ? '<span class="px-2 py-0.5 rounded-full bg-cyan-100 text-cyan-800 text-[10px] font-black">⚡ Auto-clear (8.0+)</span>' : '';
        const masteryBadge = mastery ? '<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-black">⭐⭐⭐ Mastery</span>' : '';
        const bankBadge = bankPct !== null
            ? `<span class="px-2 py-0.5 rounded-full ${prog.bank_passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'} text-[10px] font-black">Test Bank: ${bankPct}%</span>`
            : '';
        const size = quest.is_boss_fight ? 'w-20 h-20 text-3xl' : 'w-14 h-14 text-xl';
        const shape = quest.is_boss_fight ? 'rounded-2xl rotate-3' : 'rounded-full';
        const tags = (quest.question_type_tags || []).map(t => `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">${esc(t)}</span>`).join(' ');
        const disabled = state === 'locked' || Boolean(qaReason);
        const outcome = quest.syllabus && quest.syllabus.learning_outcome ? quest.syllabus.learning_outcome : '';
        return `
        <div class="flex flex-col items-center gap-1.5 w-48">
        <button type="button" data-game-quest="${esc(quest.id)}" ${disabled ? 'aria-disabled="true"' : ''}
            class="group flex flex-col items-center gap-2 w-full text-center ${disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer hover:-translate-y-1 transition'}"
            title="${esc(qaReason || (state === 'locked' ? reason_vi : (outcome || quest.title)))}">
            <span class="flex items-center justify-center border-4 font-black ${size} ${shape} ${meta.node} ${meta.ring}">${meta.icon}</span>
            <span class="text-[10px] font-black uppercase tracking-widest ${quest.is_boss_fight ? 'text-rose-600' : quest.is_side_quest ? 'text-sky-600' : 'text-slate-500'}">${esc(session)}${kind}</span>
            <span class="text-sm font-bold text-slate-800 leading-tight ${disabled ? 'blur-[0.8px]' : ''}">${esc(quest.title)}</span>
            ${ts && ts.alignment_status === 'supplementary' && quest.syllabus && quest.syllabus.session_topic ? `<span class="text-[11px] font-black text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 leading-tight">${esc(quest.syllabus.session_topic)}</span>` : ''}
            <span class="flex flex-wrap justify-center gap-1">${gemBadge} ${chestBadge} ${bookBadge} ${tags} ${bankBadge} ${masteryBadge} ${autoBadge} ${qaReason ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-black">QA blocked</span>' : ''}</span>
            ${qaReason ? `<span class="text-[11px] text-rose-700 leading-snug">${esc(qaReason)}</span>` : disabled && reason_vi ? `<span class="text-[11px] text-slate-500 leading-snug">${esc(reason_vi)}</span>` : ''}
        </button>
        ${!disabled ? `<button type="button" data-open-exercise="ex_${esc(quest.id)}" class="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-800 text-[10px] font-bold transition">📝 Bài tập buổi học</button>` : ''}
        </div>`;
    }

    function bankTestButtonsHtml(quest) {
        const matches = getRoadmapBankMatches(quest);
        if (!matches.length) return '<span class="text-xs text-slate-400">Chưa có đề thi bổ trợ; làm bài chính trong sách như hướng dẫn.</span>';
        return `<p class="mb-1 text-[10px] font-bold text-slate-500">Đề thi bổ trợ · tùy chọn, không thay bài trong sách</p>${matches.map(m => `
            <button type="button" data-bank-test="${esc(m.id)}" data-bank-part="${m.part_index ?? ''}"
                class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-bold transition text-left">
                <span>📚</span><span>${esc(cleanBankLabel(m.label))}</span>
            </button>`).join(' ')}`;
    }

    function syllabusRowsHtml(quests) {
        if (!quests.length) return '<p class="text-sm text-slate-500 text-center py-6">Chưa có buổi học trong Tier này.</p>';
        const rows = quests.map(entry => {
            const { quest, state, reason_vi, auto_cleared } = entry;
            const meta = STATE_META[state];
            const syl = quest.syllabus || {};
            const qaReason = state === 'completed' || auto_cleared ? '' : qaBlockReason(quest);
            const disabled = state === 'locked' || Boolean(qaReason);
            const tags = (quest.question_type_tags || []).map(t => `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">${esc(t)}</span>`).join(' ');
            const prog = cache.progress[quest.id];
            const plan = syl.lesson_plan || {};
            const books = syl.textbook_materials || {};
            const workflow = syl.textbook_session || {};
            const phases = (plan.phases || []).map(phase => `<li>${esc(phase.minutes)}′ · <strong>${esc(phase.phase)}:</strong> ${esc(phase.activity)}</li>`).join('');
            const reqPct = Math.round(((quest.bank_requirement && quest.bank_requirement.min_accuracy) || (quest.unlock_condition && quest.unlock_condition.min_accuracy) || 0.6) * 100);
            const bankStatus = prog && prog.bank_attempts
                ? `<p class="mt-1 text-[11px] font-black ${prog.bank_passed ? 'text-emerald-700' : 'text-slate-500'}">${prog.bank_passed ? '✅' : '📊'} Bài thi bổ trợ: ${Math.round((prog.bank_accuracy || 0) * 100)}% (không phải điều kiện Quest)</p>`
                : '<p class="mt-1 text-[11px] font-bold text-slate-400">Test Bank/Cambridge: tùy chọn, chỉ luyện thêm</p>';
            return `<tr class="border-t border-slate-100 align-top">
                <td class="p-3 whitespace-nowrap">
                    <span class="block text-xs font-black text-indigo-700">${esc(syl.chapter_label || '')}</span>
                    <span class="block text-xs font-black text-slate-900">${esc(syl.level_label || syl.session_label || `Level ${quest.order}`)}</span>
                    <span class="text-[10px] font-bold uppercase ${quest.is_boss_fight ? 'text-rose-600' : 'text-slate-400'}">${quest.is_boss_fight ? 'Boss Fight' : quest.is_side_quest ? 'Side Quest' : 'Quest'}</span>
                </td>
                <td class="p-3">
                    <p class="font-bold text-slate-900 text-sm">${esc(quest.title)} ${entry.mastery ? '<span class="ml-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-black">⭐⭐⭐ Mastery</span>' : ''}</p>
                    <p class="text-xs text-slate-600 mt-1">${esc(syl.lesson_content || `Chủ đề: ${quest.topic_tag}`)}</p>
                    ${syl.textbook_session && syl.textbook_session.alignment_status === 'supplementary' && syl.textbook_session.recommended_material ? `<p class="mt-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-900">📚 Đề xuất sách ngoài: ${esc(syl.textbook_session.recommended_material)}</p>` : ''}
                    <div class="mt-1.5 flex flex-wrap gap-1">${tags}</div>
                    ${workflow.assignment ? `<div class="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-2 text-[11px] text-amber-950"><p class="font-black">📘 BÀI CHÍNH — LÀM TRONG SÁCH</p><p class="mt-0.5">${esc(workflow.assignment)}</p></div>` : ''}
                    ${workflow.alignment_status === 'supplementary' ? `<div class="mt-1 rounded-lg bg-orange-50 border border-orange-200 px-2.5 py-2 text-[11px] text-orange-950"><p><strong>Nội dung mở rộng, ngoài chủ điểm sách:</strong> ${esc(workflow.alignment_note || '')}</p>${workflow.recommended_material ? `<p class="mt-1"><strong>Sách đề xuất:</strong> ${esc(workflow.recommended_material)}</p>` : ''}</div>` : ''}
                    ${syl.session_detail ? `<p class="mt-1 text-[11px] text-slate-500"><strong>LMS bổ trợ:</strong> ${esc(syl.session_detail)}</p>` : ''}
                    ${workflow.pre ? `<details class="mt-2 text-xs"><summary class="cursor-pointer font-black text-indigo-700">Lộ trình Pre–In–Post · ${esc(workflow.micro_skill_ratio || 'micro-skill chọn lọc')}</summary><ol class="mt-1 space-y-1"><li><strong>Pre · LMS:</strong> ${esc(workflow.pre)}</li><li><strong>In · Trên lớp:</strong> ${esc(workflow.in_class)}</li><li><strong>Post · LMS:</strong> ${esc(workflow.post)}</li></ol></details>` : ''}
                    ${plan.success_criteria ? `<details class="mt-2 text-xs"><summary class="cursor-pointer font-black text-indigo-700">Giáo án ${esc(plan.duration_minutes || 90)} phút · minh chứng · bài tập</summary>
                        <ol class="mt-1 space-y-1">${phases}</ol>
                        ${books.primary ? `<p><strong>Sách trục chính:</strong> ${esc(books.primary)} · <strong>Bổ trợ:</strong> ${esc(books.supplementary || '—')}</p><p>${esc(books.guidance || '')} Chọn Unit theo kỹ năng/chủ điểm; đối chiếu đúng ấn bản, không gán số trang khi chưa xác nhận.</p>` : ''}
                        <p><strong>Hình thức đánh giá:</strong> ${esc(plan.requires_teacher_review ? 'Bắt buộc giáo viên duyệt trước khi hoàn thành Quest.' : 'Tự/đồng đánh giá cho bài luyện; không quy đổi thành band IELTS.')}</p>
                        <p class="mt-1"><strong>Tiêu chí đạt:</strong> ${esc(plan.success_criteria)}</p>
                        <p><strong>Minh chứng:</strong> ${esc(plan.evidence)}</p>
                        <p><strong>Feedback:</strong> ${esc(plan.feedback)}</p>
                        <p><strong>Bài tập (${esc(plan.estimated_independent_minutes || '—')} phút):</strong> ${esc(plan.homework)}</p>
                    </details>` : ''}
                </td>
                <td class="p-3 text-xs text-slate-700">${esc(syl.learning_outcome || 'Hoàn thành Briefing + nộp Combat dùng tối thiểu 3 Loot.')}${bankStatus}</td>
                <td class="p-3"><div class="flex flex-col gap-1.5">${bankTestButtonsHtml(quest)}</div></td>
                <td class="p-3 whitespace-nowrap text-right">
                    ${disabled
                        ? `<span class="inline-block px-2.5 py-1 rounded-lg ${qaReason ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-500'} text-xs font-bold" title="${esc(qaReason || reason_vi)}">${qaReason ? 'QA chưa đạt' : '🔒 Khoá'}</span>`
                        : `<button type="button" data-game-quest="${esc(quest.id)}" class="px-3 py-1.5 rounded-lg ${state === 'completed' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-indigo-600 hover:bg-indigo-700'} text-white text-xs font-black">${meta.icon} ${state === 'completed' ? 'Xem lại' : 'Vào học'}</button>`}
                </td>
            </tr>`;
        }).join('');
        return `        <div class="overflow-x-auto"><table class="w-full text-left text-sm"><thead class="bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-500"><tr><th class="p-3">Buổi</th><th class="p-3">Nội dung buổi học</th><th class="p-3">Mục tiêu đầu ra</th><th class="p-3">Đề thi bổ trợ (tùy chọn)</th><th class="p-3 text-right">Trạng thái</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    }

    function getUserListField(field) {
        const curUser = getCurrentUser();
        const direct = curUser && Array.isArray(curUser[field]) ? curUser[field] : [];
        const users = typeof USERS !== 'undefined' && Array.isArray(USERS) ? USERS : (window.USERS || []);
        const matched = curUser ? users.find(u => u.uid === curUser.uid || u.user === curUser.user) : null;
        const fromList = matched && Array.isArray(matched[field]) ? matched[field] : [];
        return [...new Set([...direct, ...fromList])];
    }
    const getPlacementUnlockedTiers = () => getUserListField('placement_unlocked_tiers');
    const getMasteredSkills = () => getUserListField('mastered_skills_8plus');

    function tierHtml(entry) {
        const { tier, state, placement_unlocked, reason_vi, quests } = entry;
        const meta = STATE_META[state];
        const band = tier.band_range ? `Band ${tier.band_range[0]}${tier.band_range[1] ? '–' + tier.band_range[1] : '+'}` : '';
        const done = quests.filter(q => q.state === 'completed').length;
        const themeKey = tier.course_key ? (((tier.order - 1) % 3) + 1) : tier.order;
        const headerGradient = tier.course_key === 'mastery'
            ? (MASTERY_THEME[themeKey] || MASTERY_THEME[1])
            : (TIER_THEME[themeKey] || TIER_THEME[1]);
        const nodes = quests.map(q => questNodeHtml(q, tier.order)).join('<div class="hidden sm:block h-1 w-8 bg-slate-300 rounded self-center mt-[-3rem]"></div>');
        const bodyContent = viewMode === 'syllabus'
            ? syllabusRowsHtml(quests)
            : (quests.length
                ? `<div class="flex flex-wrap justify-center gap-y-6 gap-x-2">${nodes}</div>`
                : '<p class="text-sm text-slate-500 text-center py-6">Chưa có Quest trong Tier này.</p>');
        return `
        <section class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden ${state === 'locked' ? 'opacity-90' : ''}" data-game-tier="${esc(tier.id)}" data-state="${state}">
            <header class="bg-gradient-to-r ${headerGradient} text-white p-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p class="text-[10px] font-black uppercase tracking-widest text-white/70">${esc(tier.chapter_label || `Tier ${tier.order}`)} · ${esc(band)}</p>
                    <h3 class="text-xl font-black">${esc(tier.name)}</h3>
                    ${tier.syllabus_summary ? `<p class="text-xs text-white/85 mt-1">${esc(tier.syllabus_summary)}</p>` : ''}
                </div>
                <div class="text-right text-xs font-bold">
                    <span class="px-2 py-1 rounded-full bg-white/20">${meta.icon} ${meta.label}</span>
                    ${placement_unlocked ? '<span class="ml-1 px-2 py-1 rounded-full bg-amber-300 text-slate-900 text-[10px] font-black">🎯 Placement</span>' : ''}
                    ${state !== 'locked' ? `<p class="mt-1 text-white/80">${done}/${quests.length} Quest</p>` : ''}
                    ${tier.exit_goal ? `<p class="mt-1 text-[11px] text-amber-200">🎯 ${esc(tier.exit_goal)}</p>` : ''}
                </div>
            </header>
            <div class="${viewMode === 'syllabus' ? '' : 'p-5'} ${state === 'locked' && viewMode !== 'syllabus' ? 'blur-[1.5px] select-none' : ''}">
                ${state === 'locked' ? `<p class="p-4 pb-2 text-sm font-bold text-slate-600">🔒 Cần: ${esc(reason_vi)}</p>` : ''}
                ${bodyContent}
            </div>
        </section>`;
    }

    function viewToggleHtml() {
        const btn = (mode, label) => `<button type="button" data-roadmap-view="${mode}" class="px-3.5 py-1.5 rounded-xl text-xs font-black transition ${viewMode === mode ? 'bg-slate-900 text-white shadow' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}">${label}</button>`;
        const courseBtn = (key, label) => `<button type="button" data-roadmap-course="${key}" class="px-3 py-1.5 rounded-xl text-xs font-black transition ${activeCourse === key ? 'bg-indigo-600 text-white shadow' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}">${label}</button>`;
        const hasCourses = cache.tiers.some(t => t.course_key);
        return `<div class="space-y-2">
            <div class="flex flex-wrap items-center justify-between gap-2">
                <p class="text-xs font-bold text-slate-500">Roadmap chỉ gán Cambridge IELTS 7–21: B1 (7–9), B2 (10–15), C1 (16–21). VOL và Recent Actual để học sinh tự chọn trong Ngân hàng đề. Lịch chuẩn: 3 buổi × 90 phút/tuần; tự học dự kiến 20–30 phút/buổi ở B1, 30–45 phút/buổi ở B2/C1. Full mock dài được chia block riêng, không mặc định làm trọn sau mỗi buổi.</p>
                <div class="flex gap-1.5">${btn('map', '🗺️ Bản đồ (Map)')}${btn('syllabus', '📖 Giáo trình (Syllabus)')}</div>
            </div>
            ${hasCourses ? `<div class="flex flex-wrap gap-1.5">${courseBtn('foundation', 'Khóa 1 · Foundation (B1: 4.5–5.5)')}${courseBtn('intensive', 'Khóa 2 · Intensive (B2: 5.5–6.5)')}${courseBtn('mastery', 'Khóa 3 · Mastery (C1: 7.0–7.5+)')}${courseBtn('all', 'Tất cả (9 Tháng)')}</div>` : ''}
        </div>`;
    }

    function render() {
        if (!window.LMSGame) return;
        const allRoad = window.LMSGame.computeRoadmap(cache.tiers, cache.quests, cache.progress, getPlacementUnlockedTiers(), getMasteredSkills());
        prepareRoadmapBankMatches(allRoad.flatMap(tier => tier.quests.map(entry => entry.quest)));
        const road = activeCourse === 'all' || !allRoad.some(r => r.tier.course_key)
            ? allRoad
            : allRoad.filter(r => r.tier.course_key === activeCourse);
        const html = allRoad.length
            ? streakBannerHtml() + skillEvidenceHtml() + reviveInboxHtml() + '<div class="grid lg:grid-cols-2 gap-4">' + skillTreeHtml() + leaderboardHtml() + '</div>' + vocabBankHtml() + viewToggleHtml() + road.map(tierHtml).join('')
            : '<p class="text-center text-slate-500 py-10">Chưa có dữ liệu Game Roadmap.</p>';
        const inlineBody = document.getElementById('student-game-home-body');
        if (inlineBody) inlineBody.innerHTML = html;
    }

    let loadingPromise = null;
    window.renderInlineGameRoadmap = async function (forceRefresh = false) {
        const inlineBody = document.getElementById('student-game-home-body');
        if (!inlineBody) return;
        if (cache.tiers.length && !forceRefresh) {
            render();
        } else {
            inlineBody.innerHTML = '<p class="text-center text-slate-500 py-8">Đang tải bản đồ Spiral-Curriculum LMS...</p>';
        }
        if (loadingPromise && !forceRefresh) return loadingPromise;
        loadingPromise = (async () => {
            try {
                cache = await loadGameData();
                render();
            } catch (error) {
                console.error('Inline game roadmap failed to load', error);
                if (!cache.tiers.length) {
                    inlineBody.innerHTML = '<p class="text-center text-red-600 py-8 font-bold">Không tải được Game Roadmap. Vui lòng thử lại.</p>';
                }
            } finally {
                loadingPromise = null;
            }
        })();
        return loadingPromise;
    };

    window.openGameRoadmap = async function () {
        const inlineSec = document.getElementById('student-game-home-section');
        if (!inlineSec) {
            console.error('Game Roadmap section is missing from the student dashboard.');
            return;
        }
        document.getElementById('game-quest-panel')?.classList.add('hidden');
        inlineSec.classList.remove('hidden');
        await window.renderInlineGameRoadmap(true);
        inlineSec.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
    };

    window.openGameQuestById = async function (questId) {
        try {
            if (!cache.quests.length) {
                cache = await loadGameData();
                render();
            }
            const quest = cache.quests.find(item => item.id === questId);
            if (!quest) {
                const inlineSection = document.getElementById('student-game-home-section');
                const inlineBody = document.getElementById('student-game-home-body');
                document.getElementById('game-quest-panel')?.classList.add('hidden');
                inlineSection?.classList.remove('hidden');
                if (inlineBody) inlineBody.innerHTML = '<p class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold text-amber-900">Không tìm thấy Quest trong giáo trình hiện tại. Hãy chọn lại từ Game Roadmap.</p>';
                return;
            }
            await window.openGameQuest(quest, cache.progress[questId], { updateRoute: false });
        } catch (error) {
            console.error('Could not open routed game quest', error);
            const inlineSection = document.getElementById('student-game-home-section');
            const inlineBody = document.getElementById('student-game-home-body');
            document.getElementById('game-quest-panel')?.classList.add('hidden');
            inlineSection?.classList.remove('hidden');
            if (inlineBody) inlineBody.innerHTML = '<p class="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-bold text-rose-900">Không tải được Quest. Vui lòng quay lại Game Roadmap và thử lại.</p>';
        }
    };

    window.closeGameRoadmap = function () {
        if (typeof window.navigateAppRoute === 'function') window.navigateAppRoute('student/dashboard', true);
    };

    document.addEventListener('click', event => {
        const viewBtn = event.target.closest('[data-roadmap-view]');
        if (viewBtn) {
            viewMode = viewBtn.dataset.roadmapView;
            render();
            return;
        }
        const courseBtn = event.target.closest('[data-roadmap-course]');
        if (courseBtn) {
            activeCourse = courseBtn.dataset.roadmapCourse;
            render();
            return;
        }
        const bankBtn = event.target.closest('[data-bank-test]');
        if (bankBtn) {
            const tid = bankBtn.dataset.bankTest;
            const partRaw = bankBtn.dataset.bankPart;
            const partIdx = partRaw !== '' && Number.isFinite(Number(partRaw)) ? Number(partRaw) : null;
            if (typeof window.startTest === 'function' && partIdx !== null) window.startTest(tid, [partIdx]);
            else if (typeof window.openTestModeModal === 'function') window.openTestModeModal(tid, partIdx);
            else if (typeof window.startTest === 'function') window.startTest(tid, null);
            return;
        }
        const reviveBtn = event.target.closest('[data-revive-quest]');
        if (reviveBtn && typeof window.openGameQuest === 'function') {
            const qid = reviveBtn.dataset.reviveQuest;
            const quest = cache.quests.find(q => q.id === qid);
            if (quest) window.openGameQuest(quest, cache.progress[qid]);
            return;
        }
        const node = event.target.closest('[data-game-quest]');
        if (!node || node.getAttribute('aria-disabled') === 'true') return;
        const questId = node.dataset.gameQuest;
        if (!window.LMSGame.canStartQuest(questId, cache.tiers, cache.quests, cache.progress, getPlacementUnlockedTiers(), getMasteredSkills())) return;
        if (typeof window.openGameQuest === 'function') {
            const quest = cache.quests.find(q => q.id === questId);
            window.openGameQuest(quest, cache.progress[questId]);
        }
    });
})();
