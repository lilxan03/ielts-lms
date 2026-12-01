(function (root, factory) {
    const api = factory(root);
    if (root) root.LMSExerciseBank = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null, function (root) {
    const COURSE_LABELS = Object.freeze({
        foundation: 'B1 · Foundation (Complete IELTS 4–5)',
        intensive: 'B2 · Intensive (Complete IELTS 5–6.5)',
        mastery: 'C1 · Mastery (Mindset for IELTS 3)'
    });

    const SKILL_ICON = Object.freeze({
        reading: '📖 Reading',
        listening: '🎧 Listening',
        writing: '✍️ Writing',
        speaking: '🎤 Speaking'
    });

    let customExercisesCache = [];
    let activeModalExercise = null;

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[ch]);
    }

    /** Builds the full Exercise Bank from 108 syllabus sessions + optional teacher custom exercises. */
    function buildSessionExercises(syllabusData, game = root && root.LMSGame, customList = customExercisesCache) {
        if (!game || typeof game.buildCurriculumFromSyllabus !== 'function') {
            throw new Error('LMSGame must be loaded before LMSExerciseBank.');
        }
        const curriculum = game.buildCurriculumFromSyllabus(syllabusData);
        const sessionItems = curriculum.quests.map(quest => {
            const syl = quest.syllabus || {};
            const ts = syl.textbook_session || {};
            const stages = quest.stages || {};
            const briefing = stages.BRIEFING || {};
            const crafting = stages.CRAFTING || {};
            const combat = stages.COMBAT || {};
            const skill = String(ts.skill || (quest.bank_requirement && quest.bank_requirement.skill) || 'reading').toLowerCase();
            return Object.freeze({
                id: `ex_${quest.id}`,
                quest_id: quest.id,
                course: syl.course_key || 'foundation',
                course_label: COURSE_LABELS[syl.course_key] || syl.course_key || '',
                month: syl.month || 1,
                session_num: quest.order || 1,
                session_label: syl.session_label || `Buổi ${quest.order || 1}`,
                title: quest.title,
                topic: syl.session_topic || syl.lesson_content || '',
                skill,
                tags: quest.question_type_tags || [],
                unit_label: ts.unit_label || '',
                pages: ts.pages || '',
                assignment: ts.assignment || '',
                alignment_status: ts.alignment_status || 'aligned',
                recommended_material: ts.recommended_material || '',
                learning_outcome: syl.learning_outcome || ts.learning_outcome || '',
                briefing: {
                    instructions_vi: briefing.instructions_vi || '',
                    passage: briefing.passage || '',
                    headings: briefing.headings || null,
                    questions: briefing.questions || [],
                    loot_candidates: briefing.loot_candidates || []
                },
                crafting: {
                    steps: crafting.steps || [],
                    paraphrase_pairs: crafting.paraphrase_pairs || [],
                    tone_note: crafting.tone_note || ''
                },
                combat: {
                    instructions_vi: combat.instructions_vi || '',
                    prompt: combat.prompt || '',
                    min_words: combat.min_words || 0,
                    min_loot_used: combat.min_loot_used ?? 3
                },
                is_custom: false
            });
        });

        const customItems = (Array.isArray(customList) ? customList : []).map(c => Object.freeze({
            id: c.id || `custom_${Date.now()}`,
            quest_id: c.quest_id || '',
            course: c.course || 'foundation',
            course_label: COURSE_LABELS[c.course] || c.course || 'Custom',
            month: Number(c.month) || 1,
            session_num: Number(c.session_num) || 1,
            session_label: c.session_label || `Buổi ${c.session_num || 1}`,
            title: c.title || 'Bài tập bổ sung',
            skill: String(c.skill || 'writing').toLowerCase(),
            tags: Array.isArray(c.tags) ? c.tags : [],
            unit_label: c.unit_label || 'Giáo viên biên soạn',
            pages: c.pages || '',
            assignment: c.assignment || '',
            alignment_status: c.alignment_status || 'supplementary',
            recommended_material: c.recommended_material || '',
            learning_outcome: c.learning_outcome || '',
            briefing: c.briefing || { instructions_vi: c.instructions || '', passage: c.passage || '', questions: c.questions || [], loot_candidates: [] },
            crafting: c.crafting || { steps: [], paraphrase_pairs: [], tone_note: '' },
            combat: c.combat || { instructions_vi: c.instructions || '', prompt: c.prompt || '', min_words: Number(c.min_words) || 0, min_loot_used: 0 },
            is_custom: true
        }));

        return [...customItems, ...sessionItems];
    }

    /** Filters Exercise Bank items by course, skill, alignment, and search query. */
    function filterExercises(items, filters = {}) {
        const course = filters.course || 'all';
        const skill = filters.skill || 'all';
        const alignment = filters.alignment || 'all';
        const query = String(filters.query || '').trim().toLocaleLowerCase();
        return (Array.isArray(items) ? items : []).filter(item => {
            if (course !== 'all' && item.course !== course) return false;
            if (skill !== 'all' && item.skill !== skill) return false;
            if (alignment !== 'all' && item.alignment_status !== alignment) return false;
            if (!query) return true;
            return [
                item.title, item.topic, item.session_label, item.unit_label, item.assignment,
                item.recommended_material, item.learning_outcome, (item.tags || []).join(' ')
            ].some(v => String(v || '').toLocaleLowerCase().includes(query));
        });
    }

    async function loadCustomExercises() {
        if (!root || !root.db || typeof root.fsGetDocs !== 'function') return customExercisesCache;
        try {
            const snap = await root.fsGetDocs(root.fsCollection(root.db, root.fPath('game_exercises')));
            customExercisesCache = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        } catch (err) {
            console.warn('Could not load custom game_exercises:', err && err.message ? err.message : err);
        }
        return customExercisesCache;
    }

    function cardHtml(item, isTeacher) {
        const sourceBadge = item.is_custom
            ? '<span class="rounded-full bg-purple-100 px-2.5 py-0.5 text-[10px] font-black text-purple-800">✨ GV TỰ SOẠN</span>'
            : item.alignment_status === 'supplementary'
                ? '<span class="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-black text-amber-800">📚 SÁCH BỔ TRỢ</span>'
                : '<span class="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black text-emerald-800">📖 SÁCH CHÍNH</span>';
        const qCount = (item.briefing && item.briefing.questions ? item.briefing.questions.length : 0);
        const lootCount = (item.briefing && item.briefing.loot_candidates ? item.briefing.loot_candidates.length : 0);
        const wordInfo = item.combat && item.combat.min_words ? `${item.combat.min_words}+ từ` : 'Thực hành';
        return `<article class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between">
            <div>
                <div class="flex flex-wrap items-start justify-between gap-2">
                    <div>
                        <p class="text-[10px] font-black uppercase tracking-widest text-indigo-600">${esc(item.course_label)} · ${esc(SKILL_ICON[item.skill] || item.skill)}</p>
                        <p class="text-xs font-black text-slate-500 mt-0.5">${esc(item.session_label)} · ${esc(item.unit_label)}${item.pages ? ` (tr. ${esc(item.pages)})` : ''}</p>
                        <h3 class="mt-1 font-black text-slate-900 text-sm">${esc(item.title)}</h3>
                    </div>
                    ${sourceBadge}
                </div>
                ${item.learning_outcome ? `<p class="mt-2 text-xs text-slate-600 line-clamp-2">${esc(item.learning_outcome)}</p>` : ''}
                ${item.recommended_material ? `<p class="mt-2 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1.5 text-[11px] font-bold text-amber-900">📚 ${esc(item.recommended_material)}</p>` : ''}
                <div class="mt-3 flex flex-wrap gap-1.5 text-[10px] font-bold text-slate-600">
                    <span class="px-2 py-0.5 rounded bg-slate-100">❓ ${qCount} câu Briefing</span>
                    <span class="px-2 py-0.5 rounded bg-slate-100">💎 ${lootCount} Loot</span>
                    <span class="px-2 py-0.5 rounded bg-slate-100">⚔️ Combat: ${esc(wordInfo)}</span>
                </div>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <button type="button" data-open-exercise="${esc(item.id)}" class="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black transition">📝 Mở bài tập buổi học</button>
                <div class="flex items-center gap-1.5">
                    ${item.quest_id && !isTeacher ? `<button type="button" data-exercise-goto-quest="${esc(item.quest_id)}" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition">🗺️ Vào Quest</button>` : ''}
                    ${isTeacher && item.is_custom ? `<button type="button" data-delete-exercise="${esc(item.id)}" class="px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition">🗑️</button>` : ''}
                </div>
            </div>
        </article>`;
    }

    function renderInto(prefix, isTeacher) {
        if (!root || !root.document) return;
        const grid = root.document.getElementById(`${prefix}-grid`);
        const count = root.document.getElementById(`${prefix}-count`);
        if (!grid || !count) return;
        const items = buildSessionExercises(root.SYLLABUS_DATA);
        const course = root.document.getElementById(`${prefix}-course`)?.value || 'all';
        const skill = root.document.getElementById(`${prefix}-skill`)?.value || 'all';
        const alignment = root.document.getElementById(`${prefix}-alignment`)?.value || 'all';
        const query = root.document.getElementById(`${prefix}-search`)?.value || '';
        const filtered = filterExercises(items, { course, skill, alignment, query });
        count.textContent = `${filtered.length} bài tập buổi học (tách biệt với Ngân hàng đề thi Test Bank)`;
        grid.innerHTML = filtered.length
            ? filtered.map(item => cardHtml(item, isTeacher)).join('')
            : '<p class="col-span-full rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm font-semibold text-slate-500">Không tìm thấy bài tập phù hợp.</p>';
    }

    function renderStudent() { renderInto('exercise-bank', false); }
    function renderTeacher() { renderInto('teacher-exercise-bank', true); }

    async function renderAll() {
        await loadCustomExercises();
        renderStudent();
        renderTeacher();
    }

    function openExerciseModal(id) {
        if (!root || !root.document) return;
        const items = buildSessionExercises(root.SYLLABUS_DATA);
        const item = items.find(x => x.id === id || x.quest_id === id);
        if (!item) return;
        activeModalExercise = item;
        const modal = root.document.getElementById('exercise-bank-modal');
        const body = root.document.getElementById('exercise-bank-modal-body');
        const title = root.document.getElementById('exercise-bank-modal-title');
        if (!modal || !body || !title) return;

        title.textContent = `${item.session_label} · ${item.title}`;
        const passageHtml = Array.isArray(item.briefing.passage)
            ? item.briefing.passage.map(p => `<p class="mb-2"><strong>${esc(p.label)}.</strong> ${esc(p.text)}</p>`).join('')
            : `<p>${esc(item.briefing.passage || 'Chưa có đoạn đọc mẫu.')}</p>`;
        const lootHtml = (item.briefing.loot_candidates || []).map(l =>
            `<span class="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-bold text-amber-900">💎 ${esc(l.text)}${l.hint ? ` <span class="font-normal text-amber-700">(${esc(l.hint)})</span>` : ''}</span>`
        ).join('');
        const qHtml = (item.briefing.questions || []).map(q => {
            const opts = Array.isArray(q.options) ? q.options : ['TRUE', 'FALSE', 'NOT GIVEN'];
            return `<div class="py-2 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center gap-2">
                <span class="flex-1 text-sm text-slate-800"><strong>${esc(q.id)}.</strong> ${esc(q.text)}</span>
                <select data-ex-q="${esc(q.id)}" class="border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs font-bold bg-white">
                    <option value="">-- Chọn --</option>
                    ${opts.map(o => {
                        const val = typeof o === 'string' ? o : o.id;
                        const lbl = typeof o === 'string' ? o : `${o.id}. ${o.text}`;
                        return `<option value="${esc(val)}">${esc(lbl)}</option>`;
                    }).join('')}
                </select>
            </div>`;
        }).join('');
        const stepsHtml = (item.crafting.steps || []).map((s, i) =>
            `<li class="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs"><strong class="text-slate-900">${esc(s.title || `Bước ${i + 1}`)}</strong><p class="text-slate-600 mt-0.5">${esc(s.body)}</p></li>`
        ).join('');
        const pairsHtml = (item.crafting.paraphrase_pairs || []).map(p =>
            `<tr><td class="p-2 border border-slate-200 text-xs">${esc(p.original)}</td><td class="p-2 border border-slate-200 text-xs">${esc(p.paraphrase)}</td></tr>`
        ).join('');

        body.innerHTML = `
            <div class="p-3 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 space-y-1">
                <p><strong>📖 Giáo trình:</strong> ${esc(item.assignment || item.unit_label)}</p>
                ${item.recommended_material ? `<p class="text-amber-900"><strong>📚 Sách bổ trợ:</strong> ${esc(item.recommended_material)}</p>` : ''}
                ${item.learning_outcome ? `<p class="text-emerald-800"><strong>🎯 Mục tiêu:</strong> ${esc(item.learning_outcome)}</p>` : ''}
            </div>
            <section class="space-y-2">
                <h4 class="text-xs font-black uppercase tracking-widest text-indigo-700">1. Bài tập Briefing</h4>
                <div class="p-3.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-700 leading-relaxed">${passageHtml}</div>
                ${lootHtml ? `<div class="flex flex-wrap gap-1.5">${lootHtml}</div>` : ''}
                ${qHtml ? `<div class="p-3 rounded-xl bg-white border border-slate-200">${qHtml}<div class="mt-3 flex items-center justify-between"><span id="ex-modal-score" class="text-xs font-black text-indigo-700"></span><button type="button" id="ex-modal-check" class="px-4 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-black">Kiểm tra đáp án</button></div></div>` : ''}
            </section>
            ${stepsHtml || pairsHtml ? `<section class="space-y-2">
                <h4 class="text-xs font-black uppercase tracking-widest text-sky-700">2. Kỹ thuật Crafting</h4>
                ${stepsHtml ? `<ul class="space-y-2">${stepsHtml}</ul>` : ''}
                ${pairsHtml ? `<table class="w-full border-collapse"><thead><tr class="bg-slate-100 text-xs"><th class="p-2 border border-slate-200 text-left">Gốc</th><th class="p-2 border border-slate-200 text-left">Paraphrase</th></tr></thead><tbody>${pairsHtml}</tbody></table>` : ''}
            </section>` : ''}
            <section class="space-y-2">
                <h4 class="text-xs font-black uppercase tracking-widest text-rose-700">3. Đề bài Combat</h4>
                <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-sm text-slate-800">
                    ${item.combat.instructions_vi ? `<p class="text-xs font-bold text-indigo-700 mb-1">${esc(item.combat.instructions_vi)}</p>` : ''}
                    <p class="font-semibold">${esc(item.combat.prompt || 'Thực hành trực tiếp theo nhiệm vụ sách.')}</p>
                </div>
            </section>
        `;
        modal.classList.remove('hidden');
    }

    async function saveCustomExercise() {
        if (!root || !root.document || !root.db) return;
        const course = root.document.getElementById('new-ex-course')?.value || 'foundation';
        const skill = root.document.getElementById('new-ex-skill')?.value || 'writing';
        const sessionLabel = root.document.getElementById('new-ex-session')?.value.trim() || 'Buổi 1';
        const title = root.document.getElementById('new-ex-title')?.value.trim();
        const passage = root.document.getElementById('new-ex-passage')?.value.trim() || '';
        const prompt = root.document.getElementById('new-ex-prompt')?.value.trim() || '';
        if (!title || !prompt) {
            if (typeof root.showModalMsg === 'function') root.showModalMsg('Thiếu thông tin', 'Vui lòng nhập Tên bài tập và Đề bài thực hành.');
            return;
        }
        const id = `ex_custom_${Date.now()}`;
        const doc = {
            id, course, skill, session_label: sessionLabel, title,
            alignment_status: 'supplementary',
            briefing: { instructions_vi: 'Đọc ngữ liệu mẫu trước khi thực hành.', passage, questions: [], loot_candidates: [] },
            combat: { instructions_vi: 'Hoàn thành bài tập theo hướng dẫn của giáo viên.', prompt, min_words: 0, min_loot_used: 0 },
            created_at: Date.now()
        };
        try {
            await root.fsSetDoc(root.fsDoc(root.db, root.fPath('game_exercises'), id), doc);
            customExercisesCache.unshift(doc);
            renderTeacher();
            renderStudent();
            root.document.getElementById('new-ex-title').value = '';
            root.document.getElementById('new-ex-passage').value = '';
            root.document.getElementById('new-ex-prompt').value = '';
        } catch (err) {
            console.error('Failed to save custom exercise', err);
        }
    }

    async function deleteCustomExercise(id) {
        if (!root || !root.db || typeof root.fsDeleteDoc !== 'function') return;
        try {
            await root.fsDeleteDoc(root.fsDoc(root.db, root.fPath('game_exercises'), id));
            customExercisesCache = customExercisesCache.filter(x => x.id !== id);
            renderTeacher();
            renderStudent();
        } catch (err) { console.error('Failed to delete custom exercise', err); }
    }

    if (root && root.document) {
        root.document.addEventListener('change', event => {
            if (event.target.closest('#exercise-bank-course, #exercise-bank-skill, #exercise-bank-alignment')) renderStudent();
            if (event.target.closest('#teacher-exercise-bank-course, #teacher-exercise-bank-skill, #teacher-exercise-bank-alignment')) renderTeacher();
        });
        root.document.addEventListener('input', event => {
            if (event.target.closest('#exercise-bank-search')) renderStudent();
            if (event.target.closest('#teacher-exercise-bank-search')) renderTeacher();
        });
        root.document.addEventListener('click', event => {
            const openBtn = event.target.closest('[data-open-exercise]');
            if (openBtn) return openExerciseModal(openBtn.dataset.openExercise);
            const gotoBtn = event.target.closest('[data-exercise-goto-quest]');
            if (gotoBtn && typeof root.navigateAppRoute === 'function') {
                return root.navigateAppRoute(`student/game/${encodeURIComponent(gotoBtn.dataset.exerciseGotoQuest)}`);
            }
            const delBtn = event.target.closest('[data-delete-exercise]');
            if (delBtn) return deleteCustomExercise(delBtn.dataset.deleteExercise);
            if (event.target.closest('#ex-modal-close')) {
                root.document.getElementById('exercise-bank-modal')?.classList.add('hidden');
                return;
            }
            if (event.target.closest('#ex-modal-check') && activeModalExercise) {
                const qs = activeModalExercise.briefing.questions || [];
                let correct = 0;
                qs.forEach(q => {
                    const sel = root.document.querySelector(`#exercise-bank-modal [data-ex-q="${q.id}"]`);
                    const val = sel ? String(sel.value).trim().toLowerCase() : '';
                    const ans = String(q.answer || '').trim().toLowerCase();
                    if (val && val === ans) correct += 1;
                });
                const out = root.document.getElementById('ex-modal-score');
                if (out) out.textContent = `Kết quả: ${correct}/${qs.length} câu đúng`;
            }
        });
    }

    return Object.freeze({
        COURSE_LABELS,
        buildSessionExercises,
        filterExercises,
        renderStudent,
        renderTeacher,
        renderAll,
        openExerciseModal,
        saveCustomExercise,
        deleteCustomExercise
    });
});
