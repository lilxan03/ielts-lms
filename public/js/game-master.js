/* Teacher Game Master Dashboard (Phase 4):
   1. Grading & Revive Panel
   2. Player Analytics ("Character Build")
   3. Quest Builder (CMS)
   Depends on js/game-engine.js (window.LMSGame) and Firestore globals from js/firebase.js. */
(function () {
    const G = () => window.LMSGame;
    const el = id => document.getElementById(id);
    const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

    let gmState = {
        tab: 'grading',
        filter: 'submitted',
        tiers: [],
        quests: [],
        submissions: [],
        students: [],
        skillsByUid: {},
        progressByUid: {},
        editingQuestId: null,
        msg: ''
    };

    async function loadGameMasterData() {
        const db = window.db;
        const [tierSnap, questSnap, subSnap] = await Promise.all([
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_tiers'))),
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_quests'))),
            window.fsGetDocs(window.fsCollection(db, window.fPath('game_submissions')))
        ]);
        const sylData = typeof SYLLABUS_DATA !== 'undefined' ? SYLLABUS_DATA : window.SYLLABUS_DATA;
        const fromSyl = sylData && G() && typeof G().buildCurriculumFromSyllabus === 'function'
            ? G().buildCurriculumFromSyllabus(sylData)
            : { tiers: [], quests: [] };
        gmState.tiers = (fromSyl.tiers.length ? fromSyl.tiers : tierSnap.docs.map(d => ({ id: d.id, ...d.data() }))).sort((a, b) => a.order - b.order);
        const mergedQuests = [...fromSyl.quests];
        questSnap.docs.map(d => ({ id: d.id, ...d.data() })).forEach(cq => {
            if (fromSyl.quests.length && ['camp_q1_daily_routine_tfng', 'camp_q2_home_life_headings', 'camp_boss_daily_life'].includes(cq.id)) return;
            const idx = mergedQuests.findIndex(q => q.id === cq.id);
            if (idx >= 0) mergedQuests[idx] = cq; else mergedQuests.push(cq);
        });
        gmState.quests = mergedQuests.sort((a, b) => a.order - b.order);
        gmState.submissions = subSnap.docs.map(d => ({ id: d.id, ...d.data() }))
            .sort((a, b) => (b.updated_at || 0) - (a.updated_at || 0));

        // Build student list from global USERS if available, plus any UIDs in submissions
        const allUsers = typeof USERS !== 'undefined' && Array.isArray(USERS) ? USERS : (Array.isArray(window.USERS) ? window.USERS : []);
        const rawUsers = allUsers.filter(u => u.role === 'student' && u.uid);
        const byUid = new Map();
        rawUsers.forEach(u => byUid.set(u.uid, {
            uid: u.uid,
            user: u.user || u.username || u.uid,
            gems: Number(u.gems) || 0,
            placement_unlocked_tiers: Array.isArray(u.placement_unlocked_tiers) ? u.placement_unlocked_tiers : [],
            mastered_skills_8plus: Array.isArray(u.mastered_skills_8plus) ? u.mastered_skills_8plus : [],
            name: typeof window.formatUserDisplayName === 'function' ? window.formatUserDisplayName(u) : (u.realName || u.displayName || u.username || u.uid)
        }));
        gmState.submissions.forEach(s => {
            if (s.uid && !byUid.has(s.uid)) byUid.set(s.uid, { uid: s.uid, name: s.uid });
        });
        gmState.students = [...byUid.values()];

        // Load per-student skill + quest progress for Character Build analytics
        const skillsByUid = {};
        const progressByUid = {};
        await Promise.all(gmState.students.map(async st => {
            try {
                const [skSnap, prSnap] = await Promise.all([
                    window.fsGetDocs(window.fsCollection(db, window.fPath('game_skill_progress'), st.uid, 'skills')),
                    window.fsGetDocs(window.fsCollection(db, window.fPath('game_quest_progress'), st.uid, 'quests'))
                ]);
                const sk = {}; skSnap.docs.forEach(d => { sk[d.id] = d.data(); });
                const pr = {}; prSnap.docs.forEach(d => { pr[d.id] = d.data(); });
                skillsByUid[st.uid] = sk;
                progressByUid[st.uid] = pr;
            } catch (_) {
                skillsByUid[st.uid] = {};
                progressByUid[st.uid] = {};
            }
        }));
        gmState.skillsByUid = skillsByUid;
        gmState.progressByUid = progressByUid;
    }

    function studentName(uid) {
        const found = gmState.students.find(s => s.uid === uid);
        return found ? found.name : uid;
    }

    function questTitle(qid) {
        const found = gmState.quests.find(q => q.id === qid);
        return found ? found.title : qid;
    }

    function statusBadge(status) {
        if (status === 'completed') return '<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-100 text-emerald-800">Completed</span>';
        if (status === 'revive_requested') return '<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-orange-100 text-orange-800">Revive Requested</span>';
        return '<span class="px-2.5 py-0.5 rounded-full text-xs font-black bg-amber-100 text-amber-800">Chờ chấm</span>';
    }

    function renderGradingPanel() {
        const counts = {
            all: gmState.submissions.length,
            submitted: gmState.submissions.filter(s => s.status === 'submitted').length,
            revive_requested: gmState.submissions.filter(s => s.status === 'revive_requested').length,
            completed: gmState.submissions.filter(s => s.status === 'completed').length
        };
        const list = gmState.filter === 'all'
            ? gmState.submissions
            : gmState.submissions.filter(s => s.status === gmState.filter);

        const filterBtn = (key, label) => {
            const active = gmState.filter === key;
            return `<button type="button" data-gm-filter="${key}" class="px-3 py-1.5 rounded-xl text-xs font-black transition ${active ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}">${label} (${counts[key]})</button>`;
        };

        const cards = list.length ? list.map(sub => {
            const loot = (sub.loot_used || []).map(l => `<span class="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold">💎 ${esc(l)}</span>`).join(' ');
            const q = gmState.quests.find(x => x.id === sub.quest_id);
            const skill = String(q && q.stages && q.stages.COMBAT && q.stages.COMBAT.skill || '').toLowerCase();
            const rubricCriteria = skill === 'writing'
                ? [['task_response', 'Task Response'], ['coherence_cohesion', 'Coherence & Cohesion'], ['lexical_resource', 'Lexical Resource'], ['grammatical_range_accuracy', 'Grammatical Range & Accuracy']]
                : skill === 'speaking'
                    ? [['fluency_coherence', 'Fluency & Coherence'], ['lexical_resource', 'Lexical Resource'], ['grammatical_range_accuracy', 'Grammatical Range & Accuracy'], ['pronunciation', 'Pronunciation']]
                    : [];
            const rubricSelect = (key, label) => `<label class="block text-xs font-bold text-slate-600">${label}
                <select data-gm-rubric="${key}" data-gm-id="${esc(sub.id)}" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold">
                    <option value="">Chưa chấm</option>
                    ${Array.from({ length: 19 }, (_, index) => 9 - index * 0.5).map(value => `<option value="${value}" ${sub.rubric && Number(sub.rubric[key]) === value ? 'selected' : ''}>Band ${value.toFixed(1)}</option>`).join('')}
                </select>
            </label>`;
            return `
            <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3" data-gm-sub="${esc(sub.id)}">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p class="font-black text-slate-900">${esc(studentName(sub.uid))} · <span class="text-indigo-700">${esc(questTitle(sub.quest_id))}</span> ${q && q.is_boss_fight ? '<span class="ml-1 px-2 py-0.5 rounded bg-rose-100 text-rose-700 text-[10px] font-black uppercase">Boss Fight</span>' : ''}</p>
                        <p class="text-xs text-slate-500 mt-0.5">Attempt #${esc(sub.attempt_number || 1)} · ${sub.band != null ? `Band ${esc(sub.band)}` : 'Chưa có Band'}</p>
                    </div>
                    ${statusBadge(sub.status)}
                </div>
                <div class="flex flex-wrap gap-1.5">${loot || '<span class="text-xs text-slate-400">Không có Loot</span>'}</div>
                <pre class="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl p-4 leading-relaxed">${esc(sub.text)}</pre>
                ${rubricCriteria.length ? `<div class="grid sm:grid-cols-2 gap-3 p-3 rounded-xl bg-indigo-50 border border-indigo-100">${rubricCriteria.map(([key, label]) => rubricSelect(key, label)).join('')}</div>` : ''}
                <div class="grid sm:grid-cols-[8rem_1fr] gap-3 pt-1">
                    ${rubricCriteria.length ? '' : `<label class="block text-xs font-bold text-slate-600">Band (0–9)
                        <input type="number" step="0.5" min="0" max="9" data-gm-band="${esc(sub.id)}" value="${sub.band != null ? esc(sub.band) : ''}" placeholder="6.5" class="mt-1 w-full border border-slate-300 rounded-lg px-2.5 py-2 text-sm font-bold">
                    </label>`}
                    <label class="block text-xs font-bold text-slate-600">Nhận xét / Gợi ý sửa bài (Revive feedback)
                        <textarea rows="2" data-gm-feedback="${esc(sub.id)}" placeholder="Nhập nhận xét chi tiết hoặc hướng dẫn sửa bài..." class="mt-1 w-full border border-slate-300 rounded-lg px-3 py-2 text-sm">${esc(sub.teacher_feedback || '')}</textarea>
                    </label>
                </div>
                <div class="flex flex-wrap justify-end gap-2">
                    <button type="button" data-gm-action="revive" data-gm-id="${esc(sub.id)}" class="px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-black">🩹 Trigger Revive</button>
                    <button type="button" data-gm-action="approve" data-gm-id="${esc(sub.id)}" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black">✅ Approve &amp; Unlock Next</button>
                </div>
            </article>`;
        }).join('') : '<p class="text-center text-slate-500 py-10 bg-white rounded-2xl border border-slate-200">Không có bài nộp nào trong mục này.</p>';

        return `
            <div class="flex flex-wrap gap-2 mb-4">
                ${filterBtn('submitted', 'Chờ chấm')}
                ${filterBtn('revive_requested', 'Đang Revive')}
                ${filterBtn('completed', 'Đã duyệt')}
                ${filterBtn('all', 'Tất cả')}
            </div>
            <div class="space-y-4">${cards}</div>`;
    }

    function renderAnalyticsPanel() {
        const stats = G().computePlayerAnalytics(
            gmState.students,
            gmState.quests,
            gmState.skillsByUid,
            gmState.progressByUid,
            gmState.submissions
        );
        const kpi = (label, value, tone) => `<div class="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm"><p class="text-xs font-black uppercase tracking-widest text-slate-400">${label}</p><p class="mt-1 text-2xl font-black ${tone}">${esc(value)}</p></div>`;
        const rows = stats.students.length ? stats.students.map(st => {
            const bn = st.bottleneck
                ? `<span class="px-2 py-0.5 rounded bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">${esc(st.bottleneck.question_type)} (Lv.${st.bottleneck.level} · ${Math.round(st.bottleneck.accuracy * 100)}%)</span>`
                : '<span class="text-xs text-slate-400">Chưa có dữ liệu</span>';
            const skillChips = st.skills.map(s => `<span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-bold">${esc(s.question_type)}: Lv.${s.level}</span>`).join(' ');
            const stMeta = gmState.students.find(x => x.uid === st.uid) || {};
            const unlocked = Array.isArray(stMeta.placement_unlocked_tiers) ? stMeta.placement_unlocked_tiers : [];
            const hasB2 = unlocked.includes('intensive_m1');
            const hasC1 = unlocked.includes('mastery_m1');
            const mSkills = Array.isArray(stMeta.mastered_skills_8plus) ? stMeta.mastered_skills_8plus : [];
            const skillSkipBtns = ['reading', 'listening'].map(sk => {
                const on = mSkills.includes(sk);
                return `<button type="button" data-gm-skip-uid="${esc(st.uid)}" data-gm-skip-skill="${sk}" title="${on ? 'Tắt' : 'Bật'} Auto-clear ${sk} cho học viên đã xác nhận Band 8.0+" aria-label="${on ? 'Tắt' : 'Bật'} Auto-clear ${sk} Band 8.0+" aria-pressed="${on}" class="px-2 py-1 rounded-lg text-[10px] font-black border ${on ? 'bg-cyan-100 border-cyan-300 text-cyan-800' : 'bg-white border-slate-200 text-slate-500 hover:bg-cyan-50'}">${on ? '⚡' : '+'} 8.0+ ${sk[0].toUpperCase()}</button>`;
            }).join('');
            const bypassBtns = `
                <button type="button" data-gm-unlock-uid="${esc(st.uid)}" data-gm-unlock-tier="intensive_m1" title="Mở thẳng B2 Tháng 1 cho học viên đã đạt Placement Band 5.5+" aria-label="${hasB2 ? 'Tắt Placement Bypass B2 Tháng 1' : 'Mở B2 Tháng 1 cho học viên đạt Placement Band 5.5+'}" class="px-2 py-1 rounded-lg text-[11px] font-black border ${hasB2 ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-indigo-50'}">${hasB2 ? '✔ B2 M1 đã mở' : '🎯 Mở B2 M1 (≥5.5)'}</button>
                <button type="button" data-gm-unlock-uid="${esc(st.uid)}" data-gm-unlock-tier="mastery_m1" class="px-2 py-1 rounded-lg text-[11px] font-black border ${hasC1 ? 'bg-emerald-100 border-emerald-300 text-emerald-800' : 'bg-white border-slate-300 text-slate-700 hover:bg-indigo-50'}">${hasC1 ? '✔ C1 Unlocked' : '🔓 Unlock C1'}</button>
                ${skillSkipBtns}`;
            return `<tr class="border-t border-slate-100">
                <td class="p-3 font-bold text-slate-900">${esc(st.name)}</td>
                <td class="p-3 text-sm font-bold text-slate-700">${st.completedQuests}</td>
                <td class="p-3 text-sm font-bold text-emerald-700">${st.bossPassed}</td>
                <td class="p-3">${bn}</td>
                <td class="p-3"><div class="flex flex-wrap gap-1">${skillChips || '<span class="text-xs text-slate-400">—</span>'}</div></td>
                <td class="p-3"><div class="flex flex-wrap gap-1">${bypassBtns}</div></td>
            </tr>`;
        }).join('') : '<tr><td colspan="6" class="p-6 text-center text-slate-500">Chưa có dữ liệu học viên.</td></tr>';

        return `
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                ${kpi('Học viên', stats.totalStudents, 'text-slate-900')}
                ${kpi('Boss Fight Pass Rate', `${stats.bossPassRate}% (${stats.bossPassed}/${stats.bossAttempts})`, 'text-emerald-700')}
                ${kpi('Chờ chấm', stats.pendingSubmissions, 'text-amber-600')}
                ${kpi('Đang Revive', stats.reviveActive, 'text-orange-600')}
            </div>
            <div class="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50 text-[11px] font-black uppercase tracking-widest text-slate-500">
                        <tr><th class="p-3">Học viên</th><th class="p-3">Quests xong</th><th class="p-3">Boss Pass</th><th class="p-3">Điểm nghẽn (Skill Tree)</th><th class="p-3">Character Build</th><th class="p-3">Placement / Auto-clear</th></tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>`;
    }

    function questFormDefaults() {
        const q = gmState.quests.find(x => x.id === gmState.editingQuestId);
        if (!q) {
            return {
                id: '', tier_id: 'tier_1_camp', order: gmState.quests.length + 1, title: '', topic_tag: 'daily_life',
                question_type_tags: 'tfng', kind: 'quest', unlock_type: 'none', unlock_quest_id: '', min_accuracy: 60,
                syl_session: `Buổi ${gmState.quests.length + 1}`, syl_content: '', syl_outcome: '', linked_tests: '',
                b_skill: 'reading', b_qt: 'tfng', b_inst: 'Đọc đoạn văn, trả lời câu hỏi và lưu 5–7 Loot.',
                b_passage: '', b_questions: '1 | Statement one | TRUE', b_loot: 'phrase one | collocation\nphrase two | collocation\nphrase three | collocation\nphrase four | collocation\nphrase five | collocation',
                c_steps: 'Tìm từ khoá | Gạch chân keyword và tìm paraphrase.', c_pairs: 'phrase from passage/question | direct synonym or contrast | relation (optional)', c_tone: '',
                k_skill: 'writing', k_task: 'task2_opinion', k_inst: 'Viết bài và dùng ít nhất 3 Loot đã lưu.', k_prompt: '', k_min_words: 150, k_min_loot: 3
            };
        }
        const b = q.stages.BRIEFING || {};
        const c = q.stages.CRAFTING || {};
        const k = q.stages.COMBAT || {};
        const passage = Array.isArray(b.passage) ? b.passage.map(p => `${p.label}: ${p.text}`).join('\n') : (b.passage || '');
        return {
            id: q.id, tier_id: q.tier_id, order: q.order, title: q.title, topic_tag: q.topic_tag,
            question_type_tags: (q.question_type_tags || []).join(', '),
            kind: q.is_boss_fight ? 'boss' : q.is_side_quest ? 'side' : 'quest',
            unlock_type: q.unlock_condition?.type || 'none',
            unlock_quest_id: q.unlock_condition?.quest_id || (q.unlock_condition?.quest_ids || []).join(', '),
            min_accuracy: Math.round((q.unlock_condition?.min_accuracy || 0) * 100),
            syl_session: q.syllabus?.session_label || `Buổi ${q.order}`,
            syl_content: q.syllabus?.lesson_content || '',
            syl_outcome: q.syllabus?.learning_outcome || '',
            linked_tests: (q.linked_tests || []).map(x => typeof x === 'string' ? x : x.test_id).join(', '),
            b_skill: b.skill || 'reading', b_qt: b.question_type || 'tfng', b_inst: b.instructions_vi || '',
            b_passage: passage,
            b_questions: (b.questions || []).map(x => `${x.id} | ${x.text} | ${x.answer}`).join('\n'),
            b_loot: (b.loot_candidates || []).map(x => `${x.text} | ${x.hint || ''}`).join('\n'),
            c_steps: (c.steps || []).map(x => `${x.title} | ${x.body}`).join('\n'),
            c_pairs: (c.paraphrase_pairs || []).map(x => `${x.original} | ${x.paraphrase} | ${x.relation_vi || ''}`).join('\n'),
            c_tone: c.tone_note || '',
            k_skill: k.skill || 'writing', k_task: k.task || 'task2_opinion', k_inst: k.instructions_vi || '',
            k_prompt: k.prompt || '', k_min_words: k.min_words || 150, k_min_loot: k.min_loot_used || 3
        };
    }

    function renderBuilderPanel() {
        const f = questFormDefaults();
        const questItems = gmState.quests.map(q => `
            <button type="button" data-gm-edit-quest="${esc(q.id)}" class="w-full text-left p-3 rounded-xl border ${gmState.editingQuestId === q.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 bg-white hover:bg-slate-50'}">
                <p class="text-[10px] font-black uppercase text-slate-400">${esc(q.tier_id)} · #${esc(q.order)} ${q.is_boss_fight ? '· BOSS' : q.is_side_quest ? '· SIDE' : ''}</p>
                <p class="font-bold text-slate-900 text-sm">${esc(q.title)}</p>
            </button>`).join('');

        return `
        <div class="grid lg:grid-cols-[18rem_1fr] gap-5">
            <aside class="space-y-2">
                <button type="button" id="gm-new-quest" class="w-full px-4 py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-black">＋ Tạo Quest mới</button>
                <div class="space-y-2">${questItems}</div>
            </aside>
            <form id="gm-quest-form" class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4">
                <h3 class="font-black text-slate-900">${gmState.editingQuestId ? `Chỉnh sửa: ${esc(f.title)}` : 'Tạo Quest mới'}</h3>
                <div class="grid sm:grid-cols-3 gap-3 text-xs font-bold">
                    <label>Quest ID<input name="id" required value="${esc(f.id)}" placeholder="camp_q3_..." class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label>Tier<select name="tier_id" class="mt-1 w-full border rounded-lg p-2">${gmState.tiers.map(t => `<option value="${esc(t.id)}" ${f.tier_id === t.id ? 'selected' : ''}>Tier ${t.order}: ${esc(t.name)}</option>`).join('')}</select></label>
                    <label>Thứ tự (Order)<input name="order" type="number" min="1" value="${esc(f.order)}" class="mt-1 w-full border rounded-lg p-2"></label>
                    <label>Tiêu đề Quest<input name="title" required value="${esc(f.title)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label>Topic Tag<input name="topic_tag" required value="${esc(f.topic_tag)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label>Question Types (dấu phẩy)<input name="question_type_tags" required value="${esc(f.question_type_tags)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label>Loại<select name="kind" class="mt-1 w-full border rounded-lg p-2"><option value="quest" ${f.kind === 'quest' ? 'selected' : ''}>Quest chính</option><option value="side" ${f.kind === 'side' ? 'selected' : ''}>Side Quest</option><option value="boss" ${f.kind === 'boss' ? 'selected' : ''}>Boss Fight</option></select></label>
                    <label>Unlock Rule<select name="unlock_type" class="mt-1 w-full border rounded-lg p-2"><option value="none" ${f.unlock_type === 'none' ? 'selected' : ''}>none</option><option value="previous_quest" ${f.unlock_type === 'previous_quest' ? 'selected' : ''}>previous_quest</option><option value="all_quests_completed" ${f.unlock_type === 'all_quests_completed' ? 'selected' : ''}>all_quests_completed</option><option value="min_accuracy" ${f.unlock_type === 'min_accuracy' ? 'selected' : ''}>min_accuracy</option></select></label>
                    <label>Quest ID điều kiện / Min %<div class="flex gap-1 mt-1"><input name="unlock_quest_id" value="${esc(f.unlock_quest_id)}" placeholder="quest_id" class="w-2/3 border rounded-lg p-2 font-normal"><input name="min_accuracy" type="number" min="0" max="100" value="${esc(f.min_accuracy)}" class="w-1/3 border rounded-lg p-2"></div></label>
                </div>
                <fieldset class="border-t pt-3 space-y-2 text-xs font-bold">
                    <legend class="text-sm font-black text-emerald-700">📖 Syllabus &amp; Ngân hàng đề liên kết</legend>
                    <div class="grid sm:grid-cols-2 gap-3">
                        <label>Buổi học (Session)<input name="syl_session" value="${esc(f.syl_session)}" placeholder="Buổi 1" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                        <label>ID đề từ Test Bank (cách nhau dấu phẩy)<input name="linked_tests" value="${esc(f.linked_tests)}" placeholder="cam18_t1_r, ..." class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    </div>
                    <label class="block">Nội dung buổi học<input name="syl_content" value="${esc(f.syl_content)}" placeholder="Học kỹ năng &amp; từ vựng..." class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label class="block">Mục tiêu đầu ra (Learning Outcome)<input name="syl_outcome" value="${esc(f.syl_outcome)}" placeholder="Đạt ≥ 60% Briefing, viết ≥ 150 từ..." class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                </fieldset>
                <fieldset class="border-t pt-3 space-y-2 text-xs font-bold">
                    <legend class="text-sm font-black text-indigo-700">Stage 1: BRIEFING (Input &amp; Loot)</legend>
                    <div class="grid sm:grid-cols-2 gap-3">
                        <label>Skill<input name="b_skill" value="${esc(f.b_skill)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                        <label>Question Type<input name="b_qt" value="${esc(f.b_qt)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    </div>
                    <label class="block">Hướng dẫn (VI)<input name="b_inst" value="${esc(f.b_inst)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label class="block">Đoạn văn (Passage)<textarea name="b_passage" rows="3" class="mt-1 w-full border rounded-lg p-2 font-normal">${esc(f.b_passage)}</textarea></label>
                    <label class="block">Câu hỏi (mỗi dòng: <code>id | câu hỏi | đáp án</code>)<textarea name="b_questions" rows="3" class="mt-1 w-full border rounded-lg p-2 font-mono font-normal">${esc(f.b_questions)}</textarea></label>
                    <label class="block">Loot Candidates (5–7 dòng: <code>cụm từ | ghi chú</code>)<textarea name="b_loot" rows="4" class="mt-1 w-full border rounded-lg p-2 font-mono font-normal">${esc(f.b_loot)}</textarea></label>
                </fieldset>
                <fieldset class="border-t pt-3 space-y-2 text-xs font-bold">
                    <legend class="text-sm font-black text-indigo-700">Stage 2: CRAFTING</legend>
                    <label class="block">Các bước (mỗi dòng: <code>Tiêu đề | Nội dung</code>)<textarea name="c_steps" rows="2" class="mt-1 w-full border rounded-lg p-2 font-normal">${esc(f.c_steps)}</textarea></label>
                    <label class="block">Paraphrase Pairs (<code>cụm trong bài/câu hỏi | cách diễn đạt đối chiếu | quan hệ (tuỳ chọn)</code>)<textarea name="c_pairs" rows="3" class="mt-1 w-full border rounded-lg p-2 font-normal">${esc(f.c_pairs)}</textarea></label>
                    <label class="block">Tone Note<input name="c_tone" value="${esc(f.c_tone)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                </fieldset>
                <fieldset class="border-t pt-3 space-y-2 text-xs font-bold">
                    <legend class="text-sm font-black text-rose-700">Stage 3: COMBAT (Output)</legend>
                    <div class="grid sm:grid-cols-4 gap-3">
                        <label>Skill<input name="k_skill" value="${esc(f.k_skill)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                        <label>Task<input name="k_task" value="${esc(f.k_task)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                        <label>Min Words<input name="k_min_words" type="number" value="${esc(f.k_min_words)}" class="mt-1 w-full border rounded-lg p-2"></label>
                        <label>Min Loot Used<input name="k_min_loot" type="number" value="${esc(f.k_min_loot)}" class="mt-1 w-full border rounded-lg p-2"></label>
                    </div>
                    <label class="block">Hướng dẫn (VI)<input name="k_inst" value="${esc(f.k_inst)}" class="mt-1 w-full border rounded-lg p-2 font-normal"></label>
                    <label class="block">Đề bài Combat (Prompt)<textarea name="k_prompt" rows="2" class="mt-1 w-full border rounded-lg p-2 font-normal">${esc(f.k_prompt)}</textarea></label>
                </fieldset>
                <div class="flex justify-end"><button type="submit" class="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-black">💾 Lưu Quest</button></div>
            </form>
        </div>`;
    }

    function render() {
        const root = el('gm-root');
        if (!root) return;
        const tabBtn = (id, label) => {
            const active = gmState.tab === id;
            return `<button type="button" data-gm-tab="${id}" class="px-4 py-2 rounded-xl text-sm font-black transition ${active ? 'bg-indigo-600 text-white shadow' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'}">${label}</button>`;
        };
        const body = gmState.tab === 'grading'
            ? renderGradingPanel()
            : gmState.tab === 'analytics'
                ? renderAnalyticsPanel()
                : renderBuilderPanel();

        root.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div class="flex flex-wrap gap-2">
                    ${tabBtn('grading', '⚔️ Grading & Revive')}
                    ${tabBtn('analytics', '📊 Player Analytics')}
                    ${tabBtn('builder', '🧩 Quest Builder (CMS)')}
                </div>
                <button type="button" id="gm-refresh" class="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black text-slate-700 hover:bg-slate-100">↻ Làm mới</button>
            </div>
            ${gmState.msg ? `<p class="mb-4 p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-sm font-bold text-indigo-900">${esc(gmState.msg)}</p>` : ''}
            ${body}`;
    }

    async function handleGradeAction(subId, action) {
        const sub = gmState.submissions.find(s => s.id === subId);
        if (!sub) return;
        try {
            const quest = gmState.quests.find(item => item.id === sub.quest_id);
            const skill = String(quest && quest.stages && quest.stages.COMBAT && quest.stages.COMBAT.skill || '').toLowerCase();
            const bandInput = document.querySelector(`[data-gm-band="${CSS.escape(subId)}"]`);
            const fbInput = document.querySelector(`[data-gm-feedback="${CSS.escape(subId)}"]`);
            const rubric = {};
            document.querySelectorAll(`[data-gm-rubric][data-gm-id="${CSS.escape(subId)}"]`).forEach(input => {
                rubric[input.dataset.gmRubric] = input.value;
            });
            const updated = G().applyTeacherDecision(sub, {
                action,
                skill,
                rubric,
                band: bandInput ? bandInput.value : null,
                teacher_feedback: fbInput ? fbInput.value : ''
            });
            const batch = window.fsWriteBatch(window.db);
            batch.set(window.fsDoc(window.db, window.fPath('game_submissions'), subId), updated);
            let gemsAwarded = 0;
            let gemsWarning = '';
            if (sub.uid && sub.quest_id) {
                const progressRef = window.fsDoc(window.db, window.fPath('game_quest_progress'), sub.uid, 'quests', sub.quest_id);
                const progressSnap = await window.fsGetDoc(progressRef);
                const progress = progressSnap.exists() ? progressSnap.data() : {};
                if (action === 'approve' && !Number(progress.gems_awarded) && typeof G().getQuestGemReward === 'function') {
                    const reward = G().getQuestGemReward(quest, progress);
                    const student = gmState.students.find(item => item.uid === sub.uid);
                    if (reward.total && student && student.user) {
                        const userRef = window.fsDoc(window.db, window.fPath('users'), student.user);
                        const userSnap = await window.fsGetDoc(userRef);
                        if (userSnap.exists()) {
                            const nextGems = (Number(userSnap.data().gems) || 0) + reward.total;
                            batch.update(userRef, { gems: nextGems });
                            gemsAwarded = reward.total;
                            student.gems = nextGems;
                        } else {
                            gemsWarning = ' Không cấp được Gems: không tìm thấy hồ sơ học viên.';
                        }
                    } else if (reward.total) {
                        gemsWarning = ' Không cấp được Gems: chưa xác định được tài khoản học viên.';
                    }
                }
                batch.set(progressRef, {
                    ...progress,
                    uid: sub.uid,
                    quest_id: sub.quest_id,
                    stage_reached: 'COMBAT',
                    combat_submitted: action === 'approve',
                    status: action === 'approve' ? 'completed' : 'in_progress',
                    teacher_approved: action === 'approve',
                    ...(action === 'approve' ? { gems_awarded: gemsAwarded || Number(progress.gems_awarded) || 0 } : {}),
                    ...(action === 'approve' ? { band: updated.band } : {}),
                    updated_at: updated.updated_at
                });
            }
            await batch.commit();
            const idx = gmState.submissions.findIndex(s => s.id === subId);
            if (idx >= 0) gmState.submissions[idx] = { id: subId, ...updated };
            gmState.msg = action === 'approve'
                ? `Đã duyệt bài của ${studentName(sub.uid)} (Completed).${gemsAwarded ? ` +${gemsAwarded} Gems.` : ''}${gemsWarning}`
                : `Đã gửi yêu cầu Revive cho ${studentName(sub.uid)}.`;
            render();
        } catch (error) {
            console.error('Failed to update game submission', error);
            gmState.msg = /Cần chấm đủ 4 tiêu chí/.test(String(error && error.message))
                ? error.message
                : 'Lỗi lưu quyết định chấm bài. Vui lòng thử lại.';
            render();
        }
    }

    async function handleSaveQuest(form) {
        const fd = new FormData(form);
        const lines = key => String(fd.get(key) || '').split('\n').map(l => l.trim()).filter(Boolean);
        const split2 = line => line.split('|').map(s => s.trim());
        const split3 = line => line.split('|').map(s => s.trim());
        const kind = fd.get('kind');
        const unlockType = fd.get('unlock_type');
        const unlockRaw = String(fd.get('unlock_quest_id') || '').trim();
        const minAcc = (Number(fd.get('min_accuracy')) || 0) / 100;
        const unlock_condition = unlockType === 'previous_quest'
            ? { type: 'previous_quest', quest_id: unlockRaw, min_accuracy: minAcc }
            : unlockType === 'all_quests_completed'
                ? { type: 'all_quests_completed', quest_ids: unlockRaw.split(',').map(s => s.trim()).filter(Boolean), min_accuracy: minAcc }
                : unlockType === 'min_accuracy'
                    ? { type: 'min_accuracy', min_accuracy: minAcc }
                    : { type: 'none' };

        const linkedTests = String(fd.get('linked_tests') || '').split(',').map(s => s.trim()).filter(Boolean).map(test_id => ({ test_id }));
        const quest = {
            id: String(fd.get('id') || '').trim(),
            tier_id: String(fd.get('tier_id') || 'tier_1_camp'),
            order: Number(fd.get('order')) || 1,
            title: String(fd.get('title') || '').trim(),
            topic_tag: String(fd.get('topic_tag') || '').trim(),
            question_type_tags: String(fd.get('question_type_tags') || '').split(',').map(s => s.trim()).filter(Boolean),
            is_side_quest: kind === 'side',
            is_boss_fight: kind === 'boss',
            unlock_condition,
            syllabus: {
                session_label: String(fd.get('syl_session') || '').trim(),
                lesson_content: String(fd.get('syl_content') || '').trim(),
                learning_outcome: String(fd.get('syl_outcome') || '').trim()
            },
            linked_tests: linkedTests,
            stages: {
                BRIEFING: {
                    skill: String(fd.get('b_skill') || 'reading').trim(),
                    question_type: String(fd.get('b_qt') || 'tfng').trim(),
                    instructions_vi: String(fd.get('b_inst') || '').trim(),
                    passage: String(fd.get('b_passage') || '').trim(),
                    questions: lines('b_questions').map((line, idx) => {
                        const [id, text, answer] = split3(line);
                        return { id: Number(id) || (idx + 1), text: text || '', answer: answer || '' };
                    }),
                    loot_candidates: lines('b_loot').map(line => {
                        const [text, hint] = split2(line);
                        return { text: text || '', hint: hint || 'collocation' };
                    })
                },
                CRAFTING: {
                    steps: lines('c_steps').map(line => {
                        const [title, body] = split2(line);
                        return { title: title || '', body: body || '' };
                    }),
                    paraphrase_pairs: lines('c_pairs').map(line => {
                        const [original, paraphrase, relation_vi] = split2(line);
                        return { original: original || '', paraphrase: paraphrase || '', ...(relation_vi ? { relation_vi } : {}) };
                    }),
                    tone_note: String(fd.get('c_tone') || '').trim()
                },
                COMBAT: {
                    skill: String(fd.get('k_skill') || 'writing').trim(),
                    task: String(fd.get('k_task') || 'task2_opinion').trim(),
                    instructions_vi: String(fd.get('k_inst') || '').trim(),
                    prompt: String(fd.get('k_prompt') || '').trim(),
                    min_words: Number(fd.get('k_min_words')) || 150,
                    min_loot_used: Number(fd.get('k_min_loot')) || 3
                }
            }
        };
        const errors = G().validateQuest(quest);
        if (errors.length) {
            gmState.msg = `Quest chưa hợp lệ: ${errors.join(', ')}`;
            return render();
        }
        try {
            await window.fsSetDoc(window.fsDoc(window.db, window.fPath('game_quests'), quest.id), quest);
            const idx = gmState.quests.findIndex(q => q.id === quest.id);
            if (idx >= 0) gmState.quests[idx] = quest; else gmState.quests.push(quest);
            gmState.editingQuestId = quest.id;
            gmState.msg = `Đã lưu Quest "${quest.title}".`;
            render();
        } catch (error) {
            console.error('Failed to save quest', error);
            gmState.msg = 'Không lưu được Quest. Vui lòng thử lại.';
            render();
        }
    }

    window.renderGameMasterView = async function () {
        const root = el('gm-root');
        if (root) root.innerHTML = '<p class="text-slate-500 py-8 text-center">Đang tải dữ liệu Game Master...</p>';
        try {
            await loadGameMasterData();
            gmState.msg = '';
            render();
        } catch (error) {
            console.error('Game Master load failed', error);
            if (root) root.innerHTML = '<p class="text-red-600 py-8 text-center font-bold">Không tải được Game Master Dashboard.</p>';
        }
    };

    async function handlePlacementUnlock(uid, tierId) {
        const st = gmState.students.find(s => s.uid === uid);
        if (!st || !st.user) return;
        const cur = Array.isArray(st.placement_unlocked_tiers) ? st.placement_unlocked_tiers : [];
        const next = cur.includes(tierId) ? cur.filter(t => t !== tierId) : [...cur, tierId];
        const tierLabel = tierId === 'intensive_m1' ? 'B2 Tháng 1 (Placement Band 5.5+)' : tierId;
        try {
            await window.fsUpdateDoc(window.fsDoc(window.db, window.fPath('users'), st.user), { placement_unlocked_tiers: next });
            st.placement_unlocked_tiers = next;
            gmState.msg = next.includes(tierId)
                ? `Đã mở khoá "${tierLabel}" cho ${st.name}.`
                : `Đã tắt Placement Bypass "${tierLabel}" của ${st.name}.`;
            render();
        } catch (error) {
            console.error('Placement unlock failed', error);
            gmState.msg = 'Không cập nhật được Placement Bypass. Vui lòng thử lại.';
            render();
        }
    }

    async function handleMasteredSkillToggle(uid, skill) {
        const st = gmState.students.find(s => s.uid === uid);
        if (!st || !st.user) return;
        const cur = Array.isArray(st.mastered_skills_8plus) ? st.mastered_skills_8plus : [];
        const next = cur.includes(skill) ? cur.filter(s => s !== skill) : [...cur, skill];
        try {
            await window.fsUpdateDoc(window.fsDoc(window.db, window.fPath('users'), st.user), { mastered_skills_8plus: next });
            st.mastered_skills_8plus = next;
            gmState.msg = next.includes(skill)
                ? `Đã bật Auto-clear (8.0+) kỹ năng ${skill.toUpperCase()} cho ${st.name}.`
                : `Đã tắt Auto-clear ${skill.toUpperCase()} của ${st.name}.`;
            render();
        } catch (error) {
            console.error('Mastered skill toggle failed', error);
            gmState.msg = 'Không cập nhật được Auto-clear. Vui lòng thử lại.';
            render();
        }
    }

    document.addEventListener('click', event => {
        const root = el('gm-root');
        if (!root || !root.contains(event.target)) return;
        const skipBtn = event.target.closest('[data-gm-skip-uid]');
        if (skipBtn) return handleMasteredSkillToggle(skipBtn.dataset.gmSkipUid, skipBtn.dataset.gmSkipSkill);
        const unlockBtn = event.target.closest('[data-gm-unlock-uid]');
        if (unlockBtn) return handlePlacementUnlock(unlockBtn.dataset.gmUnlockUid, unlockBtn.dataset.gmUnlockTier);
        const tabBtn = event.target.closest('[data-gm-tab]');
        if (tabBtn) { gmState.tab = tabBtn.dataset.gmTab; gmState.msg = ''; return render(); }
        const filterBtn = event.target.closest('[data-gm-filter]');
        if (filterBtn) { gmState.filter = filterBtn.dataset.gmFilter; return render(); }
        const actionBtn = event.target.closest('[data-gm-action]');
        if (actionBtn) return handleGradeAction(actionBtn.dataset.gmId, actionBtn.dataset.gmAction);
        const editBtn = event.target.closest('[data-gm-edit-quest]');
        if (editBtn) { gmState.editingQuestId = editBtn.dataset.gmEditQuest; gmState.msg = ''; return render(); }
        if (event.target.closest('#gm-new-quest')) { gmState.editingQuestId = null; gmState.msg = ''; return render(); }
        if (event.target.closest('#gm-refresh')) return window.renderGameMasterView();
    });

    document.addEventListener('submit', event => {
        if (event.target.id === 'gm-quest-form') {
            event.preventDefault();
            handleSaveQuest(event.target);
        }
    });
})();
