/* Quest Runner (Phase 3): Briefing -> Crafting -> Combat, Loot, progress + Skill Tree writes.
   Depends on js/game-engine.js (window.LMSGame) and the Firestore globals from js/firebase.js. */
(function () {
    const G = () => window.LMSGame;
    const STAGE_LABEL = { BRIEFING: '1. Briefing', CRAFTING: '2. Crafting', COMBAT: '3. Combat' };
    const TFNG = ['TRUE', 'FALSE', 'NOT GIVEN'];

    let S = null; // runner state

    function esc(value) {
        return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    }
    const cleanBankLabel = value => typeof window.cleanTestBankLabel === 'function'
        ? window.cleanTestBankLabel(value)
        : String(value ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    const el = id => document.getElementById(id);
    const uid = () => window.isAdminStudentDemo && window.adminStudentDemoUid
        ? window.adminStudentDemoUid
        : window.auth && window.auth.currentUser && window.auth.currentUser.uid;

    // ---------- Firestore helpers ----------
    const ref = (...path) => window.fsDoc(window.db, ...path);

    async function saveProgress(progress) {
        const data = { ...progress, uid: uid(), quest_id: S.quest.id, updated_at: Date.now() };
        await window.fsSetDoc(ref(window.fPath('game_quest_progress'), uid(), 'quests', S.quest.id), data);
        S.progress = progress;
    }

    async function awardSkill(questType, skill, result) {
        const skillRef = ref(window.fPath('game_skill_progress'), uid(), 'skills', questType);
        const snap = await window.fsGetDoc(skillRef);
        const next = G().applySkillResult(snap.exists() ? snap.data() : null, { question_type: questType, skill, ...result });
        await window.fsSetDoc(skillRef, { ...next, quest_type: questType, uid: uid(), updated_at: Date.now() });
    }

    function slug(text) {
        return String(text).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
    }

    async function saveVocab(items) {
        await Promise.all(items.map(item => window.fsSetDoc(
            ref(window.fPath('game_vocab_bank'), uid(), 'items', `${S.quest.id}__${slug(item.text)}`),
            { text: item.text, note: item.hint || '', quest_id: S.quest.id, source: 'loot', created_at: Date.now() }
        )));
    }

    function submissionRef() {
        return ref(window.fPath('game_submissions'), `${uid()}__${S.quest.id}`);
    }

    // ---------- UI helpers ----------
    function setMessage(text, tone = 'info') {
        const box = el('game-quest-msg');
        if (!box) return;
        box.textContent = text || '';
        box.className = `px-5 pt-3 text-sm font-bold ${tone === 'error' ? 'text-red-600' : tone === 'ok' ? 'text-emerald-700' : 'text-indigo-700'}`;
    }

    function stepperHtml() {
        const reached = G().STAGES.indexOf(S.progress.stage_reached || 'BRIEFING');
        return G().STAGES.map((stage, i) => {
            const active = stage === S.stage;
            const locked = i > reached;
            const cls = active ? 'bg-indigo-600 text-white' : locked ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200';
            return `<button type="button" data-game-stage="${stage}" ${locked ? 'disabled' : ''} class="flex-1 px-3 py-2 rounded-xl text-xs sm:text-sm font-black transition ${cls}" ${active ? 'aria-current="step"' : ''}>${STAGE_LABEL[stage]}</button>`;
        }).join('');
    }

    function highlightLoot(text, candidates) {
        let html = esc(text);
        const order = candidates.map((c, i) => ({ c, i })).sort((a, b) => b.c.text.length - a.c.text.length);
        order.forEach(({ c, i }) => {
            const needle = esc(c.text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            html = html.replace(new RegExp(`(?![^<]*>)(${needle})`, 'gi'), `<button type="button" data-loot="${i}" class="loot-mark rounded px-0.5 bg-amber-100 border-b-2 border-amber-400 font-semibold hover:bg-amber-200">$1</button>`);
        });
        return html;
    }

    function lootChipContent(c, on) {
        return `${on ? '💎' : '◇'} <span class="flex flex-col items-start text-left leading-tight"><span>${esc(c.text)}</span>${c.hint ? `<span class="text-[10px] font-medium opacity-75">${esc(c.hint)}</span>` : ''}</span>`;
    }

    function lootChipHtml(c, i) {
        const on = S.loot.has(i);
        return `<button type="button" data-loot="${i}" aria-pressed="${on}" class="loot-chip px-3 py-1.5 rounded-xl border-2 text-sm font-bold ${on ? 'bg-amber-400 border-amber-500 text-slate-900' : 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'}">${lootChipContent(c, on)}</button>`;
    }

    function refreshLootUi() {
        const candidates = S.quest.stages.BRIEFING.loot_candidates;
        document.querySelectorAll('#game-quest-body [data-loot]').forEach(node => {
            const i = Number(node.dataset.loot);
            const on = S.loot.has(i);
            if (node.classList.contains('loot-chip')) {
                node.className = `loot-chip px-3 py-1.5 rounded-xl border-2 text-sm font-bold ${on ? 'bg-amber-400 border-amber-500 text-slate-900' : 'bg-white border-slate-300 text-slate-700 hover:border-amber-400'}`;
                node.innerHTML = lootChipContent(candidates[i], on);
                node.setAttribute('aria-pressed', String(on));
            } else {
                node.classList.toggle('bg-amber-300', on);
                node.classList.toggle('bg-amber-100', !on);
            }
        });
        const need = G().lootRequired(candidates.length);
        const counter = el('game-loot-count');
        if (counter) counter.textContent = `${S.loot.size}/${need} Loot tối thiểu`;
        const btn = el('game-briefing-submit');
        if (btn) btn.disabled = S.loot.size < need;
    }

    function bankPracticeBarHtml() {
        const bank = (typeof TEST_BANK !== 'undefined' && Array.isArray(TEST_BANK)) ? TEST_BANK : (window.TEST_BANK || []);
        const matches = G().matchBankTestsForQuest(S.quest, bank, 4);
        if (!matches.length) return `<div class="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-600"><strong>Chưa có đề thi bổ trợ liên kết.</strong> Hãy làm bài chính trong sách theo hướng dẫn; Test Bank không bắt buộc cho Quest này.</div>`;
        const btns = matches.map(m => `
            <button type="button" data-runner-bank-test="${esc(m.id)}" data-runner-bank-part="${m.part_index ?? ''}"
                class="px-3 py-1.5 rounded-lg bg-white border border-indigo-200 hover:bg-indigo-100 text-indigo-800 text-xs font-bold transition">
                📚 ${esc(cleanBankLabel(m.label))}
            </button>`).join('');
        return `<div class="mb-4 p-3 rounded-xl bg-indigo-50 border border-indigo-200 flex flex-wrap items-center justify-between gap-2">
            <span class="text-xs font-black text-indigo-900">Đề thi bổ trợ · tùy chọn (${matches[0].is_suggested ? 'gợi ý theo kỹ năng' : 'giáo viên gắn'}):</span>
            <div class="flex flex-wrap gap-1.5">${btns}</div>
        </div>`;
    }

    function syllabusBannerHtml() {
        const syl = S.quest && S.quest.syllabus;
        if (!syl) return '';
        const plan = syl.lesson_plan || {};
        const books = syl.textbook_materials || {};
        const workflow = syl.textbook_session || {};
        const phases = (plan.phases || []).map(phase => `
            <li class="flex gap-2"><span class="font-black text-indigo-700">${esc(phase.minutes)}′</span><span><strong>${esc(phase.phase)}:</strong> ${esc(phase.activity)}</span></li>`).join('');
        const workflowHtml = workflow.pre
            ? `<div class="mt-2 grid gap-2 sm:grid-cols-3">
                <p class="rounded-lg bg-white p-2"><strong>Pre · LMS:</strong> ${esc(workflow.pre)}</p>
                <p class="rounded-lg bg-white p-2"><strong>In · Trên lớp:</strong> ${esc(workflow.in_class)}</p>
                <p class="rounded-lg bg-white p-2"><strong>Post · LMS:</strong> ${esc(workflow.post)}</p>
            </div><p class="mt-2 text-[11px] font-bold text-indigo-800">Tỷ lệ micro-skill trên LMS: ${esc(workflow.micro_skill_ratio || 'chọn lọc theo trình độ')}.</p>`
            : '';
        const assessmentLabel = plan.requires_teacher_review ? 'Bắt buộc giáo viên duyệt trước khi hoàn thành Quest.' : 'Tự/đồng đánh giá cho bài luyện; không quy đổi thành band IELTS.';
        return `<div class="mb-4 p-3 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 space-y-1">
            <p><strong class="text-indigo-800">${esc(syl.session_label || 'Nội dung buổi học')}</strong></p>
            ${workflow.assignment ? `<div class="p-3 rounded-lg bg-amber-50 border-2 border-amber-300 text-amber-950"><p class="font-black">📘 NHIỆM VỤ CHÍNH — MỞ SÁCH VÀ LÀM BÀI NÀY</p><p class="mt-1">${esc(workflow.assignment)}</p><p class="mt-1 text-[11px]">Hãy làm trực tiếp trên sách/phiếu bài tập. Phần câu hỏi LMS phía dưới chỉ là luyện tập bổ trợ.</p></div>` : ''}
            ${workflow.alignment_status === 'supplementary' ? `<div class="mt-2 p-3 rounded-lg bg-orange-50 border border-orange-200 text-orange-950"><p><strong>Nội dung mở rộng, ngoài chủ điểm sách:</strong> ${esc(workflow.alignment_note || '')}</p>${workflow.recommended_material ? `<p class="mt-1"><strong>Sách đề xuất:</strong> ${esc(workflow.recommended_material)}</p>` : ''}</div>` : ''}
            ${syl.source_label ? `<p class="text-[11px] text-slate-500">${esc(syl.source_label)}</p>` : ''}
            ${workflowHtml}
            ${syl.learning_outcome ? `<p><strong class="text-emerald-800">🎯 Mục tiêu đầu ra:</strong> ${esc(syl.learning_outcome)}</p>` : ''}
            ${syl.textbook_session && syl.textbook_session.assignment ? `<p><strong class="text-sky-800">📖 Giáo trình sách:</strong> ${esc(syl.textbook_session.assignment)}</p>` : ''}
            ${syl.textbook_session && syl.textbook_session.alignment_status === 'supplementary' && syl.textbook_session.recommended_material ? `<p class="px-2.5 py-1.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900"><strong>📚 Đề xuất sách bổ sung:</strong> ${esc(syl.textbook_session.recommended_material)}</p>` : ''}
            ${plan.success_criteria ? `<details class="pt-1"><summary class="cursor-pointer font-black text-indigo-800">Giáo án ${esc(plan.duration_minutes || syl.duration_minutes || 90)} phút · tiêu chí, minh chứng & bài tập</summary>
                <ol class="mt-2 space-y-1">${phases}</ol>
                ${books.primary ? `<p><strong>Sách trục chính:</strong> ${esc(books.primary)} · <strong>Bổ trợ:</strong> ${esc(books.supplementary || '—')}</p>                <p>${esc(books.guidance || '')} Ưu tiên tham chiếu đã xác nhận; với bản scan chưa đối chiếu trang, dùng mục lục theo kỹ năng/chủ điểm.</p>` : ''}
                <p><strong>Hình thức đánh giá:</strong> ${esc(assessmentLabel)}</p>
                <p class="mt-2"><strong>Tiêu chí đạt:</strong> ${esc(plan.success_criteria)}</p>
                <p><strong>Minh chứng:</strong> ${esc(plan.evidence)}</p>
                <p><strong>Feedback:</strong> ${esc(plan.feedback)}</p>
                <p><strong>Bài tập sau buổi:</strong> ${esc(plan.homework)}</p>
            </details>` : ''}
        </div>`;
    }

    function briefingAnswerReviewHtml(questions, answers) {
        return (questions || []).map(question => {
            const options = Array.isArray(question.options) ? question.options : null;
            const format = answer => {
                if (answer == null || answer === '') return '—';
                const option = options && options.find(item => String(typeof item === 'string' ? item : item.id) === String(answer));
                return option && typeof option === 'object' ? `${option.id}. ${option.text}` : String(answer);
            };
            const normalize = value => String(value == null ? '' : value).trim().toLowerCase().replace(/\s+/g, ' ');
            const correct = normalize(answers[question.id]) === normalize(question.answer);
            return `<li class="py-2 border-b border-emerald-200 last:border-0"><strong>Câu ${esc(question.id)} · ${correct ? 'Đúng' : 'Cần xem lại'}</strong>
                <p>Bạn chọn: ${esc(format(answers[question.id]))} · Đáp án: <strong>${esc(format(question.answer))}</strong></p>
                ${question.explanation ? `<p class="text-emerald-800">${esc(question.explanation)}</p>` : ''}</li>`;
        }).join('');
    }

    // ---------- Stage renderers ----------
    function renderBriefing() {
        const b = S.quest.stages.BRIEFING;
        const passage = Array.isArray(b.passage)
            ? b.passage.map(p => `<p class="mb-3"><strong class="mr-1">${esc(p.label)}.</strong>${highlightLoot(p.text, b.loot_candidates)}</p>`).join('')
            : `<p>${highlightLoot(b.passage, b.loot_candidates)}</p>`;
        const headings = b.headings
            ? `<div class="mb-4 p-3 rounded-xl bg-slate-100 text-sm"><p class="font-black mb-1">List of Headings</p>${b.headings.map(h => `<p><strong>${esc(h.id)}</strong> ${esc(h.text)}</p>`).join('')}</div>`
            : '';
        const options = b.headings ? b.headings.map(h => h.id) : TFNG;
        const questions = b.questions.map(q => {
            const qOptions = Array.isArray(q.options) ? q.options : options;
            return `
            <label class="flex flex-col sm:flex-row sm:items-center gap-2 py-2 border-b border-slate-100">
                <span class="flex-1 text-sm"><strong>${esc(q.id)}.</strong> ${esc(q.text)}</span>
                <select data-answer="${esc(q.id)}" class="border-2 border-slate-300 rounded-lg p-2 text-sm font-bold bg-white">
                    <option value="">—</option>
                    ${qOptions.map(o => {
                        const value = typeof o === 'string' ? o : o.id;
                        const label = typeof o === 'string' ? o : `${o.id}. ${o.text}`;
                        return `<option value="${esc(value)}" ${S.answers[q.id] === value ? 'selected' : ''}>${esc(label)}</option>`;
                    }).join('')}
                </select>
            </label>`;
        }).join('');
        el('game-quest-body').innerHTML = `
            ${syllabusBannerHtml()}
            <p class="text-sm font-bold text-indigo-700 mb-3">${esc(b.instructions_vi)}</p>
            ${b.material_note ? `<p class="mb-2 rounded-lg bg-slate-50 border border-slate-200 p-2 text-xs font-bold text-slate-600">${esc(b.material_note)}</p>` : ''}
            <article class="p-4 rounded-xl bg-white border border-slate-200 leading-relaxed text-slate-800 mb-4">${passage}</article>
            <div class="mb-4"><p class="text-xs font-black uppercase tracking-widest text-amber-700 mb-2">💎 Loot — bấm để lưu vào Vocab Bank <span id="game-loot-count" class="ml-2 text-slate-500 normal-case tracking-normal"></span></p>
                <div class="flex flex-wrap gap-2">${b.loot_candidates.map(lootChipHtml).join('')}</div></div>
            ${headings}
            <div class="p-4 rounded-xl bg-white border border-slate-200">${questions}</div>
            <div id="game-briefing-result" class="mt-4"></div>
            <div class="mt-4 flex justify-end"><button id="game-briefing-submit" type="button" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-black disabled:opacity-40 disabled:cursor-not-allowed">Nộp Briefing</button></div>`;
        refreshLootUi();
    }

    function renderCrafting() {
        const c = S.quest.stages.CRAFTING;
        const steps = (c.steps || []).map((s, i) => {
            const title = /^(?:(Bước|Step)\s*\d+|\d+)\s*[:.)-]/i.test(String(s.title || '').trim()) ? s.title : `${i + 1}. ${s.title}`;
            return `<li class="p-3 rounded-xl bg-white border border-slate-200"><p class="font-black text-slate-900">${esc(title)}</p><p class="text-sm text-slate-600 mt-1">${esc(s.body)}</p></li>`;
        }).join('');
        const hasPairRelations = (c.paraphrase_pairs || []).some(p => p.relation_vi || p.relation);
        const pairs = (c.paraphrase_pairs || []).map(p => `<tr><td class="p-2 border border-slate-200">${esc(p.original)}</td><td class="p-2 border border-slate-200">${esc(p.paraphrase)}</td>${hasPairRelations ? `<td class="p-2 border border-slate-200 text-xs font-bold">${esc(p.relation_vi || p.relation || 'Đồng nghĩa')}</td>` : ''}</tr>`).join('');
        const syl = S.quest.syllabus || {};
        const focus = String(syl.session_focus || '');
        const sourceTopic = String(syl.session_topic || S.quest.title || 'chủ điểm hôm nay');
        const topic = String(syl.book_lesson_title || syl.textbook_session?.lesson_title || sourceTopic);
        const activityContext = `${focus} ${sourceTopic}`;
        const isClinic = /clinic|feedback|debrief|review|revive|chấm chữa|sửa bài/i.test(activityContext);
        const isAssessment = !isClinic && /boss|mock|benchmark|assessment|progress test|mini-boss|exam|kiểm tra/i.test(activityContext);
        const isPairPractice = Boolean(syl.topic_combat) || /combat|thực chiến|peer review|chấm 1-1/i.test(activityContext);
        const hasOneToOneReview = /chấm 1-1/i.test(focus);
        const firstSession = /Buổi 1\b/.test(String(syl.session_label || ''));
        const isC1Lesson = syl.course_key === 'mastery';
        const generalGuideItems = isAssessment
            ? [
                ['00–10', 'Khởi động & phổ biến cấu trúc', `Chốt mục tiêu ${topic}, kiểm tra thiết bị và nhắc chiến thuật làm bài.`],
                ['10–15', 'Đọc hướng dẫn & chuẩn bị', 'Mở bài thi/đề được giao, xác nhận thời gian và cách nộp trên LMS.'],
                ['15–65', 'Timed Assessment · 50 phút', 'Làm phần thi trọng tâm trong điều kiện bấm giờ. Bài thi chuẩn dài hơn 50 phút được chia tiếp thành phần tự làm trên LMS ngoài giờ lớp.'],
                ['65–80', 'Tự chấm & lập Error Log', 'Đối chiếu đáp án, ghi lại câu sai và nguyên nhân; với Writing/Speaking ghi rõ tiêu chí cần cải thiện.'],
                ['80–90', 'Feedback & kế hoạch Revive', 'Giáo viên chốt lỗi ưu tiên, phản hồi nhanh và giao phần sửa tiếp theo.']
            ]
            : isClinic
                ? [
                    ['00–10', 'Warm-up bằng lỗi thật', 'Chọn lỗi tiêu biểu từ bài gần nhất và tự dự đoán cách sửa.'],
                    ['10–25', 'Chẩn đoán nguyên nhân', `Phân loại lỗi theo mục tiêu ${topic}; xác định lỗi kỹ năng hay lỗi ngôn ngữ.`],
                    ['25–40', 'Giáo viên thị phạm', 'Cùng phân tích một bài/câu mẫu và dựng quy trình tự sửa.'],
                    ['40–65', 'Guided Repair · 25 phút', 'Học viên sửa bài của mình, làm lại câu sai hoặc viết/nói lại phần yếu; giáo viên coaching theo nhóm nhỏ.'],
                    ['65–80', 'Nộp lại & Peer Review', 'So sánh bản trước/sau, dùng checklist để góp ý chéo và nộp bản Revive trên LMS.'],
                    ['80–90', 'Feedback & mục tiêu cá nhân', 'Chốt một lỗi cần theo dõi và giao bài củng cố phù hợp.']
                ]
                : [
                    ['00–10', firstSession ? 'Diagnostic Warm-up' : 'Warm-up & Fluency', firstSession ? 'Đọc nhanh 3 câu đơn ngắn để làm quen tốc độ; chưa yêu cầu ôn nội dung buổi trước.' : 'Chữa nhanh 1–2 lỗi buổi trước; đọc nhanh hoặc kể lại nội dung quen thuộc.'],
                    ['10–25', 'Làm nhiệm vụ chính trong sách', syl.textbook_session && syl.textbook_session.assignment ? syl.textbook_session.assignment : 'Mở bài đã giao trong Student’s Book và làm trực tiếp trên sách.'],
                    ['25–40', 'Chữa bài sách & thị phạm', `Đối chiếu đáp án/bằng chứng của bài sách; giáo viên hướng dẫn kỹ thuật trọng tâm: ${topic}.`],
                    ['40–65', hasOneToOneReview ? 'Teacher 1-1 Review / Pair Practice trên bài sách' : isPairPractice ? 'Pair Work / Brainstorming trên bài sách' : 'Làm tiếp bài sách & chữa lỗi', hasOneToOneReview ? `Giáo viên chấm Writing/Speaking; học viên còn lại hoàn thành/đối chiếu bài sách và trao đổi theo cặp.` : isPairPractice ? `Dùng câu hỏi/hoạt động trong sách để luyện cặp, brainstorm và đổi vai; LMS/Test Bank chỉ là bài thêm.` : 'Hoàn thành phần Exam Task/micro-skill được giao từ sách; ghi lỗi và bằng chứng. Đề Test Bank bên dưới chỉ dùng nếu còn thời gian hoặc được giáo viên giao thêm.'],
                    ['65–80', 'Combat · Stage 3', 'Hoàn thành đầu ra của buổi, dùng Loot đã lưu; giáo viên theo dõi và hỗ trợ nhóm cần giúp.'],
                    ['80–90', 'Live Feedback & Revive', 'Chữa mẫu 1–2 bài, đánh dấu bài cần Revive và giao đề liên kết tiếp theo làm ở nhà.']
                ];
        const c1GuideItems = isAssessment
            ? [
                ['00–05', 'Setup & pressure target', `Confirm the mock block for ${topic}, timing, device and submission route.`],
                ['05–10', 'Rapid strategy check', 'Review instructions and choose a time-management rule; keep theory to five minutes.'],
                ['10–70', 'Timed Mock Block · 60 minutes', 'Complete the selected linked exam section under strict timing. Any full-length exam exceeding 60 minutes continues as an LMS assignment outside this 90-minute session.'],
                ['70–85', 'Score & diagnose', 'Review high-impact errors and distinguish evidence gaps, language errors and timing decisions.'],
                ['85–90', 'Next action', 'Record one specific revision priority for the next meeting.']
            ]
            : isClinic
                ? [
                    ['00–05', 'Retrieve one error', 'Bring one sentence or response from the previous draft and identify the score criterion it affects.'],
                    ['05–15', 'Micro-lesson · 10 minutes', `Review one precision issue in ${topic}; keep explanation brief and compare a natural and an overworked version.`],
                    ['15–25', 'Set a revision target', 'Choose the two edits with the greatest effect on meaning, cohesion or accuracy.'],
                    ['25–65', 'Timed Rewrite / Speaking Retry · 40 minutes', 'Produce a revised passage or timed speaking response without a sentence frame; use the linked material where relevant.'],
                    ['65–85', '1-1 Micro-edit & feedback', 'Teacher reviews the draft directly; peer checks one alternative reading using the four IELTS criteria.'],
                    ['85–90', 'Self-regulation note', 'Record the edit that improved the response and one pattern to monitor next time.']
                ]
                : [
                    ['00–05', 'Fluency retrieval', 'Retrieve one collocation or argument from the previous lesson and use it in a precise sentence.'],
                    ['05–15', 'Làm module chính trong Mindset 3', syl.textbook_session && syl.textbook_session.assignment ? syl.textbook_session.assignment : 'Làm Exam Skills/timed task trong module kỹ năng được giao.'],
                    ['15–25', 'Chữa distractors & bằng chứng từ sách', `Giải thích vì sao lựa chọn sai là bẫy ngay trên bài Mindset; giáo viên thị phạm một lựa chọn ngôn ngữ C1 (${topic}).`],
                    ['25–65', isPairPractice ? 'Peer Analysis · bài Mindset' : 'Timed Exam Skills · Mindset 3', isPairPractice ? `Dùng prompt/hoạt động trong module Mindset làm việc theo cặp, đổi lập trường và đánh giá bằng chứng.` : 'Hoàn thành timed task trong sách, chữa distractors và đối chiếu đáp án/giải thích. Test Bank Cambridge chỉ là bài thêm tùy chọn theo mục tiêu 50/50 của khóa.'],
                    ['65–80', 'Live Feedback & Micro-edit', 'Teacher gives focused 1-1 feedback on one draft or recording; revise the most consequential phrase or inference.'],
                    ['80–90', 'Self-check & Revive', 'Use the four-criterion checklist, record one revision goal and submit a targeted correction.']
                ];
        const guideItems = isC1Lesson ? c1GuideItems : generalGuideItems;
        const guideClass = isAssessment ? 'bg-amber-50 border-amber-200' : isClinic ? 'bg-orange-50 border-orange-200' : isPairPractice ? 'bg-violet-50 border-violet-200' : 'bg-indigo-50 border-indigo-200';
        const pacing = `<section class="mb-5 p-4 rounded-xl bg-slate-50 border border-slate-200"><p class="font-black text-slate-900 mb-1">Kế hoạch buổi học · ${esc(syl.duration_minutes || 90)} phút</p><p class="text-xs text-slate-500 mb-3">${esc(topic)}</p><div class="grid sm:grid-cols-2 gap-2 text-sm">${guideItems.map(([time, title, body]) => `<div class="p-3 rounded-lg border ${guideClass}"><b>${time}' · ${esc(title)}</b><p class="text-slate-600 mt-1">${esc(body)}</p></div>`).join('')}</div><div class="mt-3">${bankPracticeBarHtml()}</div></section>`;
        el('game-quest-body').innerHTML = `
            ${pacing}
            <ol class="space-y-3 mb-5">${steps}</ol>
            ${pairs ? `<p class="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">Paraphrasing</p><table class="w-full text-sm mb-5"><thead><tr class="bg-slate-100"><th class="p-2 border border-slate-200 text-left">Bài đọc / Câu hỏi</th><th class="p-2 border border-slate-200 text-left">Cách diễn đạt đối chiếu</th>${hasPairRelations ? '<th class="p-2 border border-slate-200 text-left">Quan hệ</th>' : ''}</tr></thead><tbody>${pairs}</tbody></table>` : ''}
            ${c.tone_note ? `<p class="p-3 rounded-xl bg-sky-50 border border-sky-200 text-sm text-sky-900 mb-5"><strong>Tone:</strong> ${esc(c.tone_note)}</p>` : ''}
            <div class="flex justify-end"><button id="game-crafting-next" type="button" class="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-black">Tiếp tục → Combat</button></div>`;
    }

    function lootItems() {
        const candidates = S.quest.stages.BRIEFING.loot_candidates;
        const picked = (S.progress.loot && S.progress.loot.length) ? S.progress.loot : [...S.loot].map(i => candidates[i].text);
        return picked;
    }

    function drawerHtml(used) {
        const items = lootItems();
        return items.length
            ? items.map(text => {
                const ok = used.includes(text);
                return `<li class="flex items-start gap-2 p-2 rounded-lg ${ok ? 'bg-emerald-50 text-emerald-800' : 'bg-white text-slate-700'} border border-slate-200 text-sm"><span aria-hidden="true">${ok ? '✅' : '⬜'}</span><span class="font-semibold">${esc(text)}</span></li>`;
            }).join('')
            : '<li class="text-sm text-slate-500">Bạn chưa lưu Loot nào ở Briefing.</li>';
    }

    function renderCombat() {
        const c = S.quest.stages.COMBAT;
        const sub = S.submission;
        const isRevive = sub && sub.status === 'revive_requested';
        const locked = sub && ['submitted', 'completed'].includes(sub.status);
        const text = locked ? sub.text : (S.draft || (isRevive ? (sub.text || '') : ''));
        const check = G().checkCombat(text, lootItems(), c);
        const wordTarget = c.min_words ? `${c.min_words}${c.max_words ? `–${c.max_words}` : '+'} từ` : 'không yêu cầu số từ';
        const submitLabel = isRevive
            ? `🔄 Nộp lại bài (Revive #${(Number(sub.attempt_number) || 1) + 1})`
            : '⚔️ Nộp Combat';
        el('game-quest-body').innerHTML = `
            <div class="grid md:grid-cols-[1fr_16rem] gap-4">
                <div>
                    ${isRevive ? `<div class="mb-3 p-3 rounded-xl bg-orange-50 border-2 border-orange-300 text-sm text-orange-950"><p class="font-black">🩹 Revive / Second Chance (Lần #${esc(sub.attempt_number || 1)})</p><p class="mt-1">${esc(sub.teacher_feedback || 'Giáo viên yêu cầu chỉnh sửa và nộp lại bài.')}</p></div>` : ''}
                    <p class="text-sm font-bold text-indigo-700 mb-2">${esc(c.instructions_vi)}</p>
                    ${c.material_note ? `<p class="mb-2 rounded-lg bg-slate-50 border border-slate-200 p-2 text-xs font-bold text-slate-600">${esc(c.material_note)}</p>` : ''}
                    <p class="p-4 rounded-xl bg-amber-50 border border-amber-200 font-semibold text-slate-800 mb-3">${esc(c.prompt)}</p>
                    <textarea id="game-combat-text" rows="14" ${locked ? 'disabled' : ''} class="w-full border-2 border-slate-300 rounded-xl p-3 text-sm leading-relaxed outline-none focus:border-indigo-500 disabled:bg-slate-100" placeholder="Viết bài của bạn ở đây...">${esc(text)}</textarea>
                    <p class="mt-2 text-xs font-bold text-slate-600"><span id="game-combat-words">${check.words}</span> từ · Mục tiêu: ${esc(wordTarget)} · Loot đã dùng: <span id="game-combat-loot">${check.lootUsed.length}</span>/${esc(Math.min(c.min_loot_used == null ? 3 : Number(c.min_loot_used), lootItems().length))}</p>
                    <p id="game-combat-problems" class="mt-1 text-xs text-red-600 font-bold"></p>
                    <div class="mt-3 flex justify-end">${locked
                        ? `<span class="px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 font-black text-sm">${sub.status === 'completed' ? `Đã hoàn thành${sub.band != null ? ` · Band ${esc(sub.band)}` : ''}` : 'Đã nộp — chờ Game Master chấm'}</span>`
                        : `<button id="game-combat-submit" type="button" class="px-5 py-2.5 rounded-xl ${isRevive ? 'bg-orange-600' : 'bg-rose-600'} text-white font-black disabled:opacity-40 disabled:cursor-not-allowed">${submitLabel}</button>`}</div>
                </div>
                <aside class="md:order-last">
                    <button id="game-drawer-toggle" type="button" aria-expanded="true" class="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-900 text-white text-sm font-black">💎 Looted Vocab <span aria-hidden="true">▾</span></button>
                    <ul id="game-loot-drawer" class="mt-2 space-y-2">${drawerHtml(check.lootUsed)}</ul>
                </aside>
            </div>`;
        updateCombatLive();
    }

    function updateCombatLive() {
        const area = el('game-combat-text');
        if (!area) return;
        const check = G().checkCombat(area.value, lootItems(), S.quest.stages.COMBAT);
        el('game-combat-words').textContent = check.words;
        el('game-combat-loot').textContent = check.lootUsed.length;
        el('game-loot-drawer').innerHTML = drawerHtml(check.lootUsed);
        el('game-combat-problems').textContent = check.problems_vi.join(' · ');
        const btn = el('game-combat-submit');
        if (btn) btn.disabled = !check.ok;
        S.draft = area.value;
    }

    function render() {
        el('game-quest-title').textContent = S.quest.title;
        el('game-quest-stepper').innerHTML = stepperHtml();
        setMessage('');
        if (S.stage === 'BRIEFING') renderBriefing();
        else if (S.stage === 'CRAFTING') renderCrafting();
        else renderCombat();
    }

    // ---------- Actions ----------
    async function submitBriefing() {
        const b = S.quest.stages.BRIEFING;
        const need = G().lootRequired(b.loot_candidates.length);
        if (S.loot.size < need) return setMessage(`Hãy lưu ít nhất ${need} Loot trước khi nộp.`, 'error');
        const score = G().scoreBriefing(b.questions, S.answers);
        const items = [...S.loot].map(i => b.loot_candidates[i]);
        const firstTime = !S.progress.stage_reached || S.progress.stage_reached === 'BRIEFING';
        try {
            const next = G().nextQuestProgress(S.progress, { type: 'briefing', accuracy: score.accuracy, loot: items.map(i => i.text) });
            await saveProgress(next);
            await saveVocab(items);
            if (firstTime) await awardSkill(b.question_type, b.skill, { correct: score.correct, total: score.total });
        } catch (error) {
            console.error('Briefing save failed', error);
            return setMessage('Không lưu được tiến độ. Vui lòng thử lại.', 'error');
        }
        el('game-quest-stepper').innerHTML = stepperHtml();
        el('game-briefing-result').innerHTML = `
            <div class="p-4 rounded-xl ${score.accuracy >= 0.6 ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-orange-50 border-orange-200 text-orange-900'} border">
                <p class="font-black">Kết quả: ${score.correct}/${score.total} (${Math.round(score.accuracy * 100)}%) · +${items.length} Loot đã vào Vocab Bank</p>
                <details class="mt-2"><summary class="cursor-pointer font-black">Đáp án & tự chữa</summary><ol class="mt-2">${briefingAnswerReviewHtml(b.questions, S.answers)}</ol></details>
                <button id="game-goto-crafting" type="button" class="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white font-black text-sm">Tiếp tục → Crafting</button>
            </div>`;
        el('game-briefing-submit').disabled = true;
    }

    async function goStage(stage) {
        S.stage = stage;
        render();
    }

    async function finishCrafting() {
        try {
            await saveProgress(G().nextQuestProgress(S.progress, { type: 'crafting' }));
        } catch (error) {
            console.error('Crafting save failed', error);
            return setMessage('Không lưu được tiến độ. Vui lòng thử lại.', 'error');
        }
        goStage('COMBAT');
    }

    async function submitCombat() {
        const c = S.quest.stages.COMBAT;
        const text = el('game-combat-text').value;
        const check = G().checkCombat(text, lootItems(), c);
        if (!check.ok) return setMessage(check.problems_vi.join(' · '), 'error');
        const isRevive = S.submission && S.submission.status === 'revive_requested';
        const requiresApproval = G().questRequiresHumanAssessment(S.quest);
        const requiresOutputEvidence = G().questRequiresOutputEvidence(S.quest);
        const now = Date.now();
        try {
            if (isRevive) {
                const payload = G().buildReviveResubmission(S.submission, text, lootItems(), now);
                await window.fsUpdateDoc(submissionRef(), payload);
                S.submission = { ...S.submission, ...payload };
            } else {
                const submission = { uid: uid(), quest_id: S.quest.id, stage: 'COMBAT', attempt_number: 1, status: 'submitted', text, loot_used: check.lootUsed, band: null, teacher_feedback: null, created_at: now, updated_at: now };
                await window.fsSetDoc(submissionRef(), submission);
                S.submission = submission;
            }
            const nextProg = G().nextQuestProgress(S.progress, { type: 'combat', isBoss: !!S.quest.is_boss_fight, requiresApproval: requiresApproval || isRevive });
            let gemGained = 0;
            if (!isRevive && !requiresApproval && !S.progress.gems_awarded && typeof G().getQuestGemReward === 'function') {
                const reward = G().getQuestGemReward(S.quest, nextProg);
                gemGained = reward.total;
                nextProg.gems_awarded = gemGained;
                const curUser = typeof currentUser !== 'undefined' ? currentUser : window.currentUser;
                if (curUser && curUser.user) {
                    curUser.gems = (Number(curUser.gems) || 0) + gemGained;
                    try {
                        await window.fsUpdateDoc(window.fsDoc(window.db, window.fPath('users'), curUser.user), { gems: curUser.gems });
                    } catch (gemErr) { console.warn('Could not persist user gems', gemErr); }
                    const shopBal = el('shop-gem-balance');
                    if (shopBal) shopBal.textContent = curUser.gems.toLocaleString();
                    const hdrBal = el('header-gem-balance');
                    if (hdrBal) hdrBal.textContent = curUser.gems.toLocaleString();
                }
            }
            await saveProgress(nextProg);
            await awardSkill(c.task, c.skill, { correct: 0, total: 0, xp: G().combatXp(check.lootUsed.length) });
            S._lastGemGained = gemGained;
        } catch (error) {
            console.error('Combat submit failed', error);
            return setMessage('Không nộp được bài. Vui lòng thử lại.', 'error');
        }
        const gemNote = S._lastGemGained ? ` (+${S._lastGemGained} 💎)` : '';
        render();
        setMessage(isRevive
            ? 'Đã nộp lại bài (Revive)! Chờ Game Master chấm điểm.'
            : requiresApproval
                ? `Đã nộp đầu ra ${S.quest.stages.COMBAT.skill}${gemNote}! Chờ giáo viên chấm theo rubric trước khi hoàn thành Quest.`
                : requiresOutputEvidence
                    ? `Đã nộp sản phẩm ${S.quest.stages.COMBAT.skill}${gemNote}! Quest hoàn tất; bài luyện này không có band nếu chưa được giáo viên chấm rubric.`
                : `Quest hoàn thành${gemNote}! Quest tiếp theo đã được mở khoá.`, 'ok');
    }

    // ---------- Public API ----------
    window.openGameQuest = async function (quest, progress, options = {}) {
        if (!quest || !uid()) return;
        S = { quest, stage: 'BRIEFING', answers: {}, loot: new Set(), progress: progress || {}, submission: null, draft: '' };
        document.getElementById('student-game-home-section')?.classList.add('hidden');
        el('game-quest-panel')?.classList.remove('hidden');
        if (options.updateRoute !== false) {
            const hash = `#/student/game/${encodeURIComponent(quest.id)}`;
            if (window.location.hash !== hash) {
                window.history.pushState({ lmsRoute: 'student' }, '', hash);
            }
        }
        // Restore saved Loot selection and any existing submission.
        const candidates = quest.stages.BRIEFING.loot_candidates;
        (S.progress.loot || []).forEach(text => { const i = candidates.findIndex(c => c.text === text); if (i >= 0) S.loot.add(i); });
        try {
            const snap = await window.fsGetDoc(submissionRef());
            if (snap.exists()) {
                S.submission = snap.data();
                if (G().questRequiresHumanAssessment(quest) && S.submission.status === 'completed' && S.submission.teacher_approved !== true) {
                    S.submission = {
                        ...S.submission,
                        status: 'revive_requested',
                        teacher_feedback: 'Bài nộp cũ chưa có minh chứng duyệt theo rubric. Vui lòng kiểm tra và nộp lại để giáo viên đánh giá.'
                    };
                }
            }
        } catch (error) { console.warn('Could not load submission', error); }
        const reached = S.progress.stage_reached || 'BRIEFING';
        S.stage = reached;
        render();
    };

    window.closeGameQuest = function () {
        S = null;
        if (typeof window.navigateAppRoute === 'function') window.navigateAppRoute('student/game', true);
    };

    document.addEventListener('click', event => {
        if (!S) return;
        const t = event.target;
        const loot = t.closest('[data-loot]');
        if (loot && el('game-quest-body')?.contains(loot) && S.stage === 'BRIEFING') {
            const i = Number(loot.dataset.loot);
            if (S.loot.has(i)) S.loot.delete(i); else S.loot.add(i);
            return refreshLootUi();
        }
        const stage = t.closest('[data-game-stage]');
        if (stage && !stage.disabled) return goStage(stage.dataset.gameStage);
        if (t.closest('#game-briefing-submit')) return submitBriefing();
        if (t.closest('#game-goto-crafting')) return goStage('CRAFTING');
        if (t.closest('#game-crafting-next')) return finishCrafting();
        if (t.closest('#game-combat-submit')) return submitCombat();
        const bankBtn = t.closest('[data-runner-bank-test]');
        if (bankBtn) {
            const tid = bankBtn.dataset.runnerBankTest;
            const partRaw = bankBtn.dataset.runnerBankPart;
            const partIdx = partRaw !== '' && Number.isFinite(Number(partRaw)) ? Number(partRaw) : null;
            if (typeof window.startTest === 'function' && partIdx !== null) window.startTest(tid, [partIdx]);
            else if (typeof window.openTestModeModal === 'function') window.openTestModeModal(tid, partIdx);
            else if (typeof window.startTest === 'function') window.startTest(tid, null);
            return;
        }
        const toggle = t.closest('#game-drawer-toggle');
        if (toggle) {
            const drawer = el('game-loot-drawer');
            const open = drawer.classList.toggle('hidden') === false;
            toggle.setAttribute('aria-expanded', String(open));
        }
    });
    document.addEventListener('input', event => {
        if (!S) return;
        if (event.target.id === 'game-combat-text') updateCombatLive();
    });
    document.addEventListener('change', event => {
        if (!S) return;
        const answer = event.target.closest('[data-answer]');
        if (answer) S.answers[answer.dataset.answer] = answer.value;
    });
})();
