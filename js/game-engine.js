/**
 * Gamified Spiral-Curriculum LMS - pure data model + rules helpers.
 * No DOM / Firebase access, so it runs in the browser (window.LMSGame) and in node tests.
 *
 * Firestore collections (all new, additive):
 *   game_tiers/{tierId}
 *   game_quests/{questId}                 (stages embedded: BRIEFING / CRAFTING / COMBAT)
 *   game_skill_progress/{uid}/skills/{questType}
 *   game_quest_progress/{uid}/quests/{questId}
 *   game_vocab_bank/{uid}/items/{itemId}
 *   game_submissions/{submissionId}
 *
 * @typedef {Object} Tier
 * @property {string} id
 * @property {number} order                 1..4
 * @property {string} name                  e.g. "The Camp"
 * @property {[number, number|null]} band_range
 * @property {string[]} contexts            context families for this tier
 * @property {{type:'none'|'boss_fight_passed', tier_id?:string, min_accuracy?:number}} unlock_rules
 *
 * @typedef {Object} Quest
 * @property {string} id
 * @property {string} tier_id
 * @property {number} order
 * @property {string} title
 * @property {string} topic_tag
 * @property {string[]} question_type_tags
 * @property {boolean} is_side_quest
 * @property {boolean} is_boss_fight
 * @property {{type:'none'|'previous_quest'|'min_accuracy'|'all_quests_completed',
 *             quest_id?:string, quest_ids?:string[], min_accuracy?:number}} unlock_condition
 * @property {{BRIEFING:Object, CRAFTING:Object, COMBAT:Object}} stages
 *
 * @typedef {Object} UserSkillProgress   // doc id = question type
 * @property {string} question_type
 * @property {string} skill              reading | listening | writing | speaking
 * @property {number} level              1..5
 * @property {number} xp
 * @property {number} attempts
 * @property {number} correct
 * @property {number} total
 * @property {number} accuracy           0..1
 *
 * @typedef {Object} QuestSubmission
 * @property {string} uid
 * @property {string} quest_id
 * @property {'COMBAT'} stage
 * @property {number} attempt_number
 * @property {'submitted'|'revive_requested'|'completed'} status
 * @property {string} text
 * @property {string[]} loot_used
 * @property {number|null} band
 * @property {string|null} teacher_feedback
 */
(function (root, factory) {
    const api = factory();
    if (root) root.LMSGame = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null, function () {
    const STAGES = Object.freeze(['BRIEFING', 'CRAFTING', 'COMBAT']);
    const SUBMISSION_STATUSES = Object.freeze(['submitted', 'revive_requested', 'completed']);
    const LOOT_MIN = 5;
    const LOOT_MAX = 7;
    const COMBAT_MIN_LOOT_USED = 3;

    const TIERS = Object.freeze([
        { id: 'tier_1_camp', order: 1, name: 'The Camp', cefr: 'B1', chapter_label: 'Chapter 1 · B1 Foundation', band_range: [4.5, 5.5], contexts: ['personal', 'daily_life'], unlock_rules: { type: 'none' }, syllabus_summary: 'Nền tảng B1: từ vựng đời sống, đọc hiểu T/F/NG & Matching Headings trong Test Bank, viết đoạn/bài Task 2 cơ bản.', exit_goal: 'Band 4.5–5.5 (B1) · Vượt Boss Fight ≥ 70%' },
        { id: 'tier_2_frontier', order: 2, name: 'The Frontier', cefr: 'B2', chapter_label: 'Chapter 2 · B2 Intermediate', band_range: [5.5, 6.5], contexts: ['social'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_1_camp', min_accuracy: 0.7 }, syllabus_summary: 'Chặng B2: chủ đề xã hội, tăng tốc độ paraphrase & lập luận Task 2 trên kho đề B2.', exit_goal: 'Band 5.5–6.5 (B2) · Vượt Boss Fight ≥ 70%' },
        { id: 'tier_3_citadel', order: 3, name: 'The Citadel', cefr: 'C1', chapter_label: 'Chapter 3 · C1 Advanced', band_range: [6.5, 7.5], contexts: ['academic', 'macro'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_2_frontier', min_accuracy: 0.7 }, syllabus_summary: 'Chặng C1: ngữ cảnh học thuật & kinh tế – môi trường, xử lý bẫy nâng cao.', exit_goal: 'Band 6.5–7.5 (C1) · Vượt Boss Fight ≥ 70%' },
        { id: 'tier_4_endgame', order: 4, name: 'Endgame', cefr: 'C1+/C2', chapter_label: 'Chapter 4 · Mastery', band_range: [7.5, null], contexts: ['abstract', 'nuanced'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_3_citadel', min_accuracy: 0.7 }, syllabus_summary: 'Chặng Mastery: chủ đề trừu tượng & sắc thái học thuật cao, tối ưu Band 7.5+.', exit_goal: 'Band 7.5+ · Hoàn thành toàn bộ khóa học' }
    ]);

    // Cumulative XP needed to reach Lv.1..Lv.5
    const LEVEL_XP = Object.freeze([0, 100, 250, 500, 900]);

    function levelFromXp(xp) {
        const value = Number(xp) || 0;
        let level = 1;
        LEVEL_XP.forEach((need, index) => { if (value >= need) level = index + 1; });
        return level;
    }

    /** Returns the next UserSkillProgress after one scored attempt. Pure. */
    function applySkillResult(prev, result) {
        const base = prev || { question_type: result.question_type, skill: result.skill, level: 1, xp: 0, attempts: 0, correct: 0, total: 0, accuracy: 0 };
        const total = Math.max(0, Number(result.total) || 0);
        const correct = Math.min(total, Math.max(0, Number(result.correct) || 0));
        const gained = Number.isFinite(result.xp) ? Math.max(0, result.xp) : correct * 10;
        const next = {
            ...base,
            xp: base.xp + gained,
            attempts: base.attempts + 1,
            correct: base.correct + correct,
            total: base.total + total
        };
        next.accuracy = next.total ? next.correct / next.total : 0;
        next.level = levelFromXp(next.xp);
        return next;
    }

    /** Validates a Quest doc; returns an array of problems (empty = valid). */
    function validateQuest(quest) {
        const errors = [];
        const q = quest || {};
        ['id', 'tier_id', 'title', 'topic_tag'].forEach(key => { if (!q[key] || typeof q[key] !== 'string') errors.push(`missing ${key}`); });
        if (!Array.isArray(q.question_type_tags) || !q.question_type_tags.length) errors.push('question_type_tags must be non-empty');
        if (typeof q.is_side_quest !== 'boolean') errors.push('is_side_quest must be boolean');
        if (typeof q.is_boss_fight !== 'boolean') errors.push('is_boss_fight must be boolean');
        if (q.is_side_quest && q.is_boss_fight) errors.push('a quest cannot be both side quest and boss fight');
        if (!q.unlock_condition || !q.unlock_condition.type) errors.push('missing unlock_condition');
        const stages = q.stages || {};
        STAGES.forEach(stage => { if (!stages[stage]) errors.push(`missing stage ${stage}`); });
        const briefing = stages.BRIEFING;
        if (briefing) {
            const loot = briefing.loot_candidates;
            if (!Array.isArray(loot) || loot.length < LOOT_MIN || loot.length > LOOT_MAX) errors.push(`BRIEFING.loot_candidates must have ${LOOT_MIN}-${LOOT_MAX} items`);
            if (!Array.isArray(briefing.questions) || !briefing.questions.length) errors.push('BRIEFING.questions required');
        }
        if (stages.COMBAT && !(stages.COMBAT.prompt && stages.COMBAT.skill)) errors.push('COMBAT needs prompt and skill');
        return errors;
    }

    /** Which looted items appear in a submission (case-insensitive, whole phrase). */
    function findLootUsed(text, lootItems) {
        const haystack = String(text || '').toLowerCase().replace(/\s+/g, ' ');
        return (lootItems || []).filter(item => {
            const needle = String(item || '').toLowerCase().replace(/\s+/g, ' ').trim();
            return needle && haystack.includes(needle);
        });
    }

    // ---------------- Unlock engine (Phase 2) ----------------
    // progress: { [questId]: { status: 'in_progress'|'completed', best_accuracy: 0..1 } }

    function questTitle(quests, id) {
        const found = (quests || []).find(q => q.id === id);
        return found ? found.title : id;
    }

    function isCompleted(progress, questId, minAccuracy) {
        const p = progress && progress[questId];
        if (!p || p.status !== 'completed') return false;
        if (p.auto_cleared) return true;
        return (Number(p.best_accuracy) || 0) >= (Number(minAccuracy) || 0);
    }

    /** Evaluates one unlock_condition. Returns { met, reason_vi }. */
    function evaluateCondition(condition, quest, quests, progress) {
        const c = condition || { type: 'none' };
        const min = Number(c.min_accuracy) || 0;
        const pct = Math.round(min * 100);
        if (c.type === 'none') return { met: true, reason_vi: '' };
        if (c.type === 'previous_quest') {
            const met = isCompleted(progress, c.quest_id, min);
            return { met, reason_vi: met ? '' : `Hoàn thành "${questTitle(quests, c.quest_id)}"${pct ? ` với độ chính xác ≥ ${pct}%` : ''}` };
        }
        if (c.type === 'all_quests_completed') {
            const missing = (c.quest_ids || []).filter(id => !isCompleted(progress, id, min));
            return { met: !missing.length, reason_vi: missing.length ? `Hoàn thành: ${missing.map(id => questTitle(quests, id)).join(', ')}${pct ? ` (≥ ${pct}%)` : ''}` : '' };
        }
        if (c.type === 'min_accuracy') {
            const done = (quests || []).filter(q => q.tier_id === quest.tier_id && !q.is_boss_fight && !q.is_side_quest && progress && progress[q.id] && progress[q.id].status === 'completed');
            const avg = done.length ? done.reduce((s, q) => s + (Number(progress[q.id].best_accuracy) || 0), 0) / done.length : 0;
            const met = done.length > 0 && avg >= min;
            return { met, reason_vi: met ? '' : `Cần độ chính xác trung bình ≥ ${pct}% trong Tier này` };
        }
        return { met: false, reason_vi: 'Điều kiện mở khoá không hợp lệ' };
    }

    function bossOf(tierId, quests) {
        return (quests || []).find(q => q.tier_id === tierId && q.is_boss_fight);
    }

    /** Returns { unlocked, reason_vi, placement_unlocked? } for a tier. */
    function evaluateTierUnlock(tier, tiers, quests, progress, unlockedTiers) {
        const bypass = Array.isArray(unlockedTiers) ? unlockedTiers : [];
        if (tier && (bypass.includes(tier.id) || (tier.course_key && bypass.includes(tier.course_key)))) {
            return { unlocked: true, reason_vi: '', placement_unlocked: true };
        }
        const rule = (tier && tier.unlock_rules) || { type: 'none' };
        if (rule.type === 'none') return { unlocked: true, reason_vi: '' };
        if (rule.type === 'boss_fight_passed') {
            const prevTier = (tiers || []).find(t => t.id === rule.tier_id);
            const boss = bossOf(rule.tier_id, quests);
            if (!boss) return { unlocked: false, reason_vi: 'Tier trước chưa có Boss Fight' };
            const ok = isCompleted(progress, boss.id, rule.min_accuracy);
            const pct = Math.round((Number(rule.min_accuracy) || 0) * 100);
            return { unlocked: ok, reason_vi: ok ? '' : `Vượt qua Boss Fight của ${prevTier ? prevTier.name : 'Tier trước'}${pct ? ` (≥ ${pct}%)` : ''}` };
        }
        return { unlocked: false, reason_vi: 'Điều kiện mở khoá không hợp lệ' };
    }

    /**
     * Computes the whole roadmap state. Pure.
     * masteredSkills: optional array of skills (e.g. ['reading','listening']) scored 8.0+ in mock/placement,
     * allowing C1 Mastery non-boss quests of those skills to auto-clear so students focus on weak skills.
     */
    function computeRoadmap(tiers, quests, progress, unlockedTiers, masteredSkills) {
        const prog = { ...(progress || {}) };
        const skipSet = new Set((Array.isArray(masteredSkills) ? masteredSkills : []).map(s => String(s).toLowerCase()));
        if (skipSet.size) {
            (quests || []).forEach(q => {
                if (q.is_boss_fight) return;
                const isC1 = q.syllabus && q.syllabus.course_key === 'mastery';
                const qSkill = String((q.bank_requirement && q.bank_requirement.skill) || (q.stages && q.stages.BRIEFING && q.stages.BRIEFING.skill) || '').toLowerCase();
                if (isC1 && qSkill && skipSet.has(qSkill) && (!prog[q.id] || prog[q.id].status !== 'completed')) {
                    prog[q.id] = { ...(prog[q.id] || {}), status: 'completed', auto_cleared: true };
                }
            });
        }
        return [...(tiers || [])].sort((a, b) => a.order - b.order).map(tier => {
            const tierUnlock = evaluateTierUnlock(tier, tiers, quests, prog, unlockedTiers);
            const tierQuests = (quests || []).filter(q => q.tier_id === tier.id).sort((a, b) => a.order - b.order);
            const questStates = tierQuests.map(quest => {
                const autoCleared = Boolean(prog[quest.id] && prog[quest.id].auto_cleared);
                const mastery = Boolean(prog[quest.id] && (Number(prog[quest.id].best_accuracy) || 0) >= 0.8);
                if (isCompleted(prog, quest.id, 0)) return { quest, state: 'completed', mastery, auto_cleared: autoCleared, reason_vi: autoCleared ? 'Auto-clear (8.0+)' : '' };
                if (!tierUnlock.unlocked) return { quest, state: 'locked', mastery: false, auto_cleared: false, reason_vi: tierUnlock.reason_vi };
                const cond = evaluateCondition(quest.unlock_condition, quest, quests, prog);
                return { quest, state: cond.met ? 'unlocked' : 'locked', mastery: false, auto_cleared: false, reason_vi: cond.reason_vi };
            });
            const boss = tierQuests.find(q => q.is_boss_fight);
            const bossDone = boss ? isCompleted(prog, boss.id, 0) : false;
            const required = tierQuests.filter(q => !q.is_side_quest && !q.is_boss_fight);
            const allRequiredDone = required.every(q => isCompleted(prog, q.id, 0));
            let state = 'locked';
            if (tierUnlock.unlocked) state = (bossDone && allRequiredDone) ? 'completed' : 'unlocked';
            return { tier, state, placement_unlocked: !!tierUnlock.placement_unlocked, reason_vi: tierUnlock.reason_vi, quests: questStates };
        });
    }

    /** Can the student open this quest? */
    function canStartQuest(questId, tiers, quests, progress, unlockedTiers, masteredSkills) {
        for (const entry of computeRoadmap(tiers, quests, progress, unlockedTiers, masteredSkills)) {
            const hit = entry.quests.find(item => item.quest.id === questId);
            if (hit) return hit.state !== 'locked';
        }
        return false;
    }

    // ---------------- Quest Runner helpers (Phase 3) ----------------

    function normAnswer(value) {
        return String(value == null ? '' : value).trim().toLowerCase().replace(/\s+/g, ' ');
    }

    /** Scores Briefing answers. answers: { [questionId]: string }. */
    function scoreBriefing(questions, answers) {
        const list = questions || [];
        const correct = list.filter(q => normAnswer((answers || {})[q.id]) === normAnswer(q.answer)).length;
        return { correct, total: list.length, accuracy: list.length ? correct / list.length : 0 };
    }

    /** XP bar data for the Skill Tree widget. */
    function levelProgress(xp) {
        const value = Math.max(0, Number(xp) || 0);
        const level = levelFromXp(value);
        if (level >= LEVEL_XP.length) return { level, pct: 100, current: value, next: null };
        const floor = LEVEL_XP[level - 1];
        const next = LEVEL_XP[level];
        return { level, pct: Math.round(((value - floor) / (next - floor)) * 100), current: value, next };
    }

    /** Minimum Loot a student must save before leaving the Briefing. */
    function lootRequired(candidateCount) {
        return Math.min(LOOT_MIN, Math.max(0, candidateCount | 0));
    }

    /** Combat submit gate. Returns { ok, words, lootUsed, problems_vi[] }. */
    function checkCombat(text, lootItems, combat) {
        const words = (String(text || '').trim().match(/\S+/g) || []).length;
        const used = findLootUsed(text, lootItems);
        const minWords = (combat && combat.min_words) || 0;
        const maxWords = combat && Number(combat.max_words) > 0 ? Number(combat.max_words) : 0;
        const requestedMinLoot = combat && combat.min_loot_used != null
            ? Math.max(0, Number(combat.min_loot_used) || 0)
            : COMBAT_MIN_LOOT_USED;
        const minLoot = Math.min(requestedMinLoot, (lootItems || []).length);
        const problems_vi = [];
        if (words < minWords) problems_vi.push(`Cần tối thiểu ${minWords} từ (hiện có ${words})`);
        if (maxWords && words > maxWords) problems_vi.push(`Không vượt quá ${maxWords} từ (hiện có ${words})`);
        if (used.length < minLoot) problems_vi.push(`Cần dùng ít nhất ${minLoot} Loot (hiện dùng ${used.length})`);
        return { ok: !problems_vi.length, words, lootUsed: used, problems_vi };
    }

    /**
     * Merges a stage event into a quest_progress doc. Pure.
     * event: { type:'briefing', accuracy, loot[] } | { type:'crafting' } | { type:'combat', isBoss }
     */
    function nextQuestProgress(prev, event) {
        const base = { status: 'in_progress', stage_reached: 'BRIEFING', best_accuracy: 0, loot: [], combat_submitted: false, ...(prev || {}) };
        const order = STAGES;
        const reach = stage => (order.indexOf(stage) > order.indexOf(base.stage_reached) ? stage : base.stage_reached);
        if (event.type === 'briefing') {
            return { ...base, stage_reached: reach('CRAFTING'), best_accuracy: Math.max(base.best_accuracy, event.accuracy || 0), loot: [...(event.loot || [])] };
        }
        if (event.type === 'crafting') return { ...base, stage_reached: reach('COMBAT') };
        if (event.type === 'combat') {
            // Boss Fights wait for Game Master approval (Phase 4); normal quests complete on submit.
            return { ...base, stage_reached: 'COMBAT', combat_submitted: true, status: event.isBoss ? 'in_progress' : 'completed' };
        }
        return base;
    }

    /** Skill XP for a combat submission. */
    function combatXp(lootUsedCount) {
        return 30 + 5 * Math.max(0, lootUsedCount | 0);
    }

    // ---------------- Game Master & Revive helpers (Phase 4) ----------------

    /** Builds a student resubmission update payload after a Revive request. */
    function buildReviveResubmission(oldSub, newText, lootItems, now = Date.now()) {
        if (!oldSub || oldSub.status !== 'revive_requested') {
            throw new Error('Chỉ có thể nộp lại bài đang ở trạng thái Revive');
        }
        return {
            uid: oldSub.uid,
            quest_id: oldSub.quest_id,
            stage: oldSub.stage || 'COMBAT',
            attempt_number: (Number(oldSub.attempt_number) || 1) + 1,
            status: 'submitted',
            text: String(newText || ''),
            loot_used: findLootUsed(newText, lootItems),
            band: oldSub.band ?? null,
            teacher_feedback: oldSub.teacher_feedback ?? null,
            updated_at: now
        };
    }

    /** Applies teacher grading decision ('approve' | 'revive') to a submission. */
    function applyTeacherDecision(sub, decision, now = Date.now()) {
        const action = decision && decision.action;
        const feedback = String((decision && decision.teacher_feedback) || '').trim() || null;
        if (action === 'approve') {
            const bandVal = decision.band === '' || decision.band == null ? null : Number(decision.band);
            return {
                ...sub,
                status: 'completed',
                band: Number.isFinite(bandVal) ? bandVal : null,
                teacher_feedback: feedback,
                updated_at: now
            };
        }
        if (action === 'revive') {
            return {
                ...sub,
                status: 'revive_requested',
                band: null,
                teacher_feedback: feedback || 'Vui lòng xem lại góp ý và chỉnh sửa bài viết.',
                updated_at: now
            };
        }
        throw new Error('Invalid teacher decision action');
    }

    /** Computes per-student Character Build analytics and overall Boss Fight pass rate. */
    function computePlayerAnalytics(students, quests, skillsByUid, progressByUid, submissions) {
        const bossIds = new Set((quests || []).filter(q => q.is_boss_fight).map(q => q.id));
        const subs = submissions || [];
        const bossSubs = subs.filter(s => bossIds.has(s.quest_id));
        const bossPassed = bossSubs.filter(s => s.status === 'completed').length;
        const bossPassRate = bossSubs.length ? Math.round((bossPassed / bossSubs.length) * 100) : 0;

        const rows = (students || []).map(st => {
            const uid = st.uid || st.id;
            const skillsMap = (skillsByUid && skillsByUid[uid]) || {};
            const skillList = Object.entries(skillsMap).map(([type, data]) => ({
                question_type: type,
                level: Number(data.level) || 1,
                accuracy: Number(data.accuracy) || 0,
                xp: Number(data.xp) || 0
            }));
            skillList.sort((a, b) => (a.level - b.level) || (a.accuracy - b.accuracy));
            const bottleneck = skillList[0] || null;
            const progMap = (progressByUid && progressByUid[uid]) || {};
            const mySubs = subs.filter(s => s.uid === uid);
            const completedQuests = Object.values(progMap).filter(p => p && p.status === 'completed').length;
            const myBossPassed = mySubs.filter(s => bossIds.has(s.quest_id) && s.status === 'completed').length;
            const reviveCount = mySubs.filter(s => s.status === 'revive_requested').length;
            const pendingCount = mySubs.filter(s => s.status === 'submitted').length;
            return {
                uid,
                name: st.name || st.displayName || st.username || uid,
                completedQuests,
                bossPassed: myBossPassed,
                pendingCount,
                reviveCount,
                bottleneck,
                skills: skillList
            };
        });

        return {
            totalStudents: rows.length,
            bossPassRate,
            bossPassed,
            bossAttempts: bossSubs.length,
            pendingSubmissions: subs.filter(s => s.status === 'submitted').length,
            reviveActive: subs.filter(s => s.status === 'revive_requested').length,
            students: rows
        };
    }

    /** Extracts unique question types present inside a TEST_BANK part. */
    function extractPartQuestionTypes(part) {
        const types = new Set();
        const pushType = t => {
            if (!t) return;
            const norm = String(t).toLowerCase().trim();
            if (norm) types.add(norm);
        };
        ((part && part.questions) || []).forEach(q => pushType(q && q.type));
        ((part && part.blocks) || []).forEach(b => pushType(b && b.type));
        return [...types];
    }

    /**
     * Resolves explicit linked_tests on a Quest, or matches tests/parts in TEST_BANK
     * that actually contain the Quest's question_type_tags (e.g. tfng, matching_headings).
     */
    function matchBankTestsForQuest(quest, testBank, maxSuggested = 4) {
        const bank = Array.isArray(testBank) ? testBank : [];
        if (!quest || !bank.length) return [];
        const explicit = Array.isArray(quest.linked_tests) ? quest.linked_tests : [];
        if (explicit.length) {
            return explicit.map(link => {
                const tid = typeof link === 'string' ? link : link.test_id;
                const found = bank.find(t => t.id === tid);
                if (!found) return null;
                const partIdx = link && Number.isInteger(link.part_index) ? link.part_index : null;
                const partTitle = partIdx !== null && found.parts && found.parts[partIdx] ? found.parts[partIdx].title : '';
                return {
                    id: found.id,
                    title: found.title || found.id,
                    module: found.module || 'reading',
                    part_index: partIdx,
                    part_title: partTitle,
                    matched_types: quest.question_type_tags || [],
                    label: (link && link.label) || (partTitle ? `${found.title} · ${partTitle}` : (found.title || found.id)),
                    is_suggested: false
                };
            }).filter(Boolean);
        }

        const bSkill = quest.stages && quest.stages.BRIEFING && quest.stages.BRIEFING.skill;
        const wantedSkill = String((quest.bank_requirement && quest.bank_requirement.skill) || bSkill || '').toLowerCase();
        const wantedTypes = (quest.question_type_tags || []).map(t => String(t).toLowerCase());
        const candidates = [];

        bank.forEach(test => {
            const mod = String(test.module || '').toLowerCase();
            if (wantedSkill && mod !== wantedSkill) return;
            const parts = Array.isArray(test.parts) ? test.parts : [];
            let bestPartIdx = null;
            let bestTypes = [];
            let bestScore = 0;

            parts.forEach((part, idx) => {
                const pTypes = extractPartQuestionTypes(part);
            const overlap = wantedTypes.filter(wt => pTypes.includes(wt)
                || (wt === 'tfng' && pTypes.includes('ynng'))
                || (mod === 'listening' && wt === 'form_completion' && pTypes.includes('fill_blanks'))
                || (mod === 'writing' && ['task1', 'task2_opinion'].includes(wt) && pTypes.includes('essay'))
                || (mod === 'speaking' && wt.startsWith('speaking_part') && pTypes.includes('audio_record')));
                if (overlap.length > bestScore) {
                    bestScore = overlap.length;
                    bestPartIdx = idx;
                    bestTypes = overlap;
                }
            });

            if (bestScore > 0 || !wantedTypes.length) {
                const partTitle = bestPartIdx !== null && parts[bestPartIdx] ? parts[bestPartIdx].title : '';
                candidates.push({
                    score: bestScore * 10 + (parts.length ? 1 : 0),
                    entry: {
                        id: test.id,
                        title: test.title || test.id,
                        module: mod,
                        part_index: bestPartIdx,
                        part_title: partTitle,
                        matched_types: bestTypes,
                        label: partTitle ? `${test.title} (${partTitle})` : (test.title || test.id),
                        is_suggested: true
                    }
                });
            }
        });

        return candidates.sort((a, b) => b.score - a.score).slice(0, maxSuggested).map(c => c.entry);
    }

    /** Parses a TEST_BANK submission score (e.g. "15/20", "75%", "6.5") into 0..1 accuracy. */
    function parseSubmissionAccuracy(sub, testObj, targetTypes) {
        if (!sub) return null;
        if (testObj && Array.isArray(testObj.parts) && sub.answers && typeof sub.answers === 'object') {
            let correct = 0;
            let total = 0;
            const wanted = new Set((targetTypes || []).map(t => String(t).toLowerCase()));
            testObj.parts.forEach(part => {
                (part.questions || []).forEach(q => {
                    const qType = String(q.type || '').toLowerCase();
                    if (wanted.size && !wanted.has(qType) && !(wanted.has('tfng') && qType === 'ynng')) return;
                    if (q.correctAnswers && typeof q.correctAnswers === 'object') {
                        Object.entries(q.correctAnswers).forEach(([qid, ans]) => {
                            total++;
                            if (normAnswer(sub.answers[qid]) === normAnswer(ans)) correct++;
                        });
                    } else if (q.answer != null && q.id != null) {
                        total++;
                        if (normAnswer(sub.answers[q.id]) === normAnswer(q.answer)) correct++;
                    }
                });
            });
            if (total > 0) return correct / total;
        }
        const raw = String(sub.score || '').trim();
        const frac = raw.match(/^(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/);
        if (frac && Number(frac[2]) > 0) return Math.min(1, Number(frac[1]) / Number(frac[2]));
        const pct = raw.match(/^(\d+(?:\.\d+)?)\s*%$/);
        if (pct) return Math.min(1, Number(pct[1]) / 100);
        const band = Number(raw);
        if (Number.isFinite(band) && band > 0 && band <= 9) return Math.min(1, band / 9);
        return null;
    }

    /** Evaluates how well the student completed a Quest's linked/matching TEST_BANK drills. */
    function evaluateBankProgressForQuest(quest, testBank, submissions) {
        const matches = matchBankTestsForQuest(quest, testBank, 20);
        const matchedIds = new Set(matches.map(m => m.id));
        const reqAcc = (quest && quest.bank_requirement && Number(quest.bank_requirement.min_accuracy))
            || (quest && quest.unlock_condition && Number(quest.unlock_condition.min_accuracy))
            || 0.6;
        const relevantSubs = (submissions || []).filter(s => matchedIds.has(s.testId));
        let best = 0;
        let hasScored = false;
        relevantSubs.forEach(sub => {
            const testObj = (testBank || []).find(t => t.id === sub.testId);
            const acc = parseSubmissionAccuracy(sub, testObj, quest.question_type_tags || []);
            if (acc !== null) {
                hasScored = true;
                if (acc > best) best = acc;
            }
        });
        return {
            attempted: relevantSubs.length > 0,
            matched_sub_count: relevantSubs.length,
            best_accuracy: hasScored ? best : 0,
            required_accuracy: reqAcc,
            passed: hasScored && best >= reqAcc
        };
    }

    /** Merges real TEST_BANK submission results into quest_progress without overwriting higher Briefing scores. */
    function mergeBankSubmissionsIntoProgress(quests, testBank, submissions, baseProgress) {
        const out = { ...(baseProgress || {}) };
        (quests || []).forEach(q => {
            const bankEval = evaluateBankProgressForQuest(q, testBank, submissions);
            const prev = out[q.id] || {};
            const bestAcc = Math.max(Number(prev.best_accuracy) || 0, bankEval.best_accuracy);
            const completedByBank = bankEval.passed && !q.is_boss_fight;
            out[q.id] = {
                ...prev,
                best_accuracy: bestAcc,
                bank_accuracy: bankEval.best_accuracy,
                bank_passed: bankEval.passed,
                bank_attempts: bankEval.matched_sub_count,
                status: prev.status === 'completed' || completedByBank ? 'completed' : (prev.status || (bankEval.attempted ? 'in_progress' : undefined))
            };
        });
        return out;
    }

    function inferSessionMeta(session) {
        const text = `${session.focus || ''} ${session.topic || ''} ${session.detail || ''}`.toLowerCase();
        let skill = 'reading';
        if (/listening|nghe|dictation|part\s*[1-4]/i.test(text) && !/reading|passage/i.test(session.focus || '')) skill = 'listening';
        else if (/writing|task\s*[12]|essay|biểu đồ|line\/bar/i.test(session.focus || '')) skill = 'writing';
        else if (/speaking/i.test(session.focus || '')) skill = 'speaking';

        const tags = [];
        if (/true\s*\/\s*false|tfng/i.test(text)) tags.push('tfng');
        if (/yes\s*\/\s*no|ynng/i.test(text)) tags.push('ynng');
        if (/matching headings|headings/i.test(text)) tags.push('matching_headings');
        if (/matching info|matching features|kéo thả thông tin/i.test(text)) tags.push('matching_info');
        if (/map\s*labelling|map grid|map hotspots/i.test(text)) tags.push('map_labelling_grid');
        if (/multiple choice|mcq|pick\s*2/i.test(text)) tags.push('mcq');
        if (/gap-?fill|completion|form fill|note fill|summary|diagram|flowchart/i.test(text)) tags.push('fill_blanks');
        if (/task\s*1|dynamic|static|process|map/i.test(text) && skill === 'writing') tags.push('task1');
        if (/task\s*2|opinion|discussion|essay/i.test(text)) tags.push('task2_opinion');
        if (/speaking part\s*1/i.test(text)) tags.push('speaking_part1');
        if (/speaking part\s*2/i.test(text)) tags.push('speaking_part2');
        if (/speaking part\s*3/i.test(text)) tags.push('speaking_part3');
        if (!tags.length) tags.push(skill === 'listening' ? 'fill_blanks' : skill === 'writing' ? 'task2_opinion' : skill === 'speaking' ? 'speaking_part2' : 'tfng');

        const isErrorClinic = /error clinic|buff cuối/i.test(`${session.focus || ''} ${session.topic || ''}`);
        const inferredBoss = !isErrorClinic && ((session.b % 12 === 0) || /mini-boss|final boss|kiểm tra|mock exam|progress test|đánh giá đầu ra/i.test(`${session.focus || ''} ${session.topic || ''}`));
        const isBoss = typeof session.is_boss_fight === 'boolean' ? session.is_boss_fight : inferredBoss;
        return { skill, tags, isBoss };
    }

    const FOUNDATION_B1_TOPIC_TAGS = {
        1: 'Daily Life', 2: 'Personal Information & Registration', 3: 'Education & Daily Life',
        4: 'Education & Study', 5: 'Accommodation & Appointments', 6: 'Work & Leisure',
        7: 'Local Libraries', 8: 'Accommodation & Travel', 9: 'Housing & Cities',
        10: 'Transport & City Life', 11: 'Travel & Appointments', 12: 'IELTS Assessment',
        13: 'Production & Charts', 14: 'Museums & Public Services', 15: 'Travel & Experiences',
        16: 'Community & Environment', 17: 'Places & Directions', 18: 'Town Planning',
        19: 'Education & Group Work', 20: 'Work & Modern Life', 21: 'Technology & Communication',
        22: 'Health & Sleep', 23: 'Events & Transport', 24: 'Mid-course Assessment',
        25: 'Courses & Registration', 26: 'Wildlife & Conservation', 27: 'Nature & Environment',
        28: 'Social Media & Society', 29: 'Transport Trends', 30: 'Media Literacy',
        31: 'Reading Exam Skills', 32: 'Listening Exam Skills', 33: 'Computer-based Testing',
        34: 'Graduation Mock Exam', 35: 'Error Log & Map/Process', 36: 'Graduation Assessment'
    };

    // B1 primary Test Bank skill/type and Stage 3 output are specified per lesson;
    // this avoids guessing a skill from words such as "Part 1" or "trả lời".
    const FOUNDATION_B1_QA = {
        1:{skill:'reading',tags:['tfng'],combat_skill:'writing',task:'sentence_building'},
        2:{skill:'listening',tags:['fill_blanks'],combat_skill:'speaking',task:'form_completion'},
        3:{skill:'speaking',tags:['speaking_part1'],combat_skill:'speaking',task:'speaking_part1'},
        4:{skill:'reading',tags:['fill_blanks'],combat_skill:'reading',task:'fill_blanks'},
        5:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        6:{skill:'speaking',tags:['speaking_part1'],combat_skill:'writing',task:'guided_writing'},
        7:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'},
        8:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        9:{skill:'speaking',tags:['speaking_part1'],combat_skill:'speaking',task:'speaking_part1'},
        10:{skill:'reading',tags:['fill_blanks'],combat_skill:'reading',task:'fill_blanks'},
        11:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        12:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'},
        13:{skill:'writing',tags:['task1'],combat_skill:'writing',task:'task1'},
        14:{skill:'listening',tags:['multiple_choice'],combat_skill:'listening',task:'multiple_choice'},
        15:{skill:'speaking',tags:['speaking_part2'],combat_skill:'speaking',task:'speaking_part2'},
        16:{skill:'reading',tags:['matching_headings'],combat_skill:'reading',task:'matching_headings'},
        17:{skill:'listening',tags:['map_labelling_grid'],combat_skill:'speaking',task:'guided_speaking'},
        18:{skill:'speaking',tags:['speaking_part1'],combat_skill:'speaking',task:'speaking_part1'},
        19:{skill:'reading',tags:['matching_info'],combat_skill:'reading',task:'matching_info'},
        20:{skill:'reading',tags:['matching_info'],combat_skill:'writing',task:'sentence_building'},
        21:{skill:'speaking',tags:['speaking_part3'],combat_skill:'speaking',task:'speaking_part3'},
        22:{skill:'reading',tags:['fill_blanks'],combat_skill:'writing',task:'guided_writing'},
        23:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        24:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'},
        25:{skill:'listening',tags:['multiple_choice'],combat_skill:'listening',task:'multiple_choice'},
        26:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        27:{skill:'speaking',tags:['speaking_part2'],combat_skill:'speaking',task:'speaking_part2'},
        28:{skill:'writing',tags:['task2_opinion'],combat_skill:'writing',task:'guided_writing'},
        29:{skill:'writing',tags:['task1'],combat_skill:'writing',task:'task1'},
        30:{skill:'writing',tags:['task2_opinion'],combat_skill:'writing',task:'guided_writing'},
        31:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'},
        32:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        33:{skill:'listening',tags:['fill_blanks'],combat_skill:'listening',task:'fill_blanks'},
        34:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'},
        35:{skill:'reading',tags:['map_labelling_grid'],combat_skill:'writing',task:'guided_writing'},
        36:{skill:'reading',tags:['tfng'],combat_skill:'reading',task:'tfng'}
    };

    const FOUNDATION_B1_OUTCOMES = {
        1:'Viết đoạn 60–80 từ về một ngày bận rộn, dùng 3 cụm Loot và 2 từ nối câu.',
        2:'Điền chính xác họ tên, số điện thoại, ngày giờ và học phí vào form nghe Part 1.',
        3:'Trả lời 6 câu Speaking Part 1 bằng khung Direct Answer + Reason và because / especially.',
        4:'Hoàn thành 10 chỗ trống Note/Table, mỗi đáp án không quá 2 từ.',
        5:'Dự đoán đáp án và ghi lại đáp án cuối sau khi người nói tự sửa.',
        6:'Trả lời câu hỏi Work & Leisure và viết 60–80 từ với When, If hoặc Although.',
        7:'Trả lời 7 câu TFNG và gạch chân bằng chứng cho từng đáp án.',
        8:'Điền chính xác 10 thông tin đặt phòng gồm giá, giờ, ngày và địa chỉ.',
        9:'Nói 1–1.5 phút về nơi ở hoặc quê hương, kèm 5 câu mô tả cụ thể.',
        10:'Trả lời 8 câu Short Answer bằng từ khóa và paraphrase trong bài đọc.',
        11:'Đạt 8/10 câu Listening Part 1 và sửa lỗi nghe, chính tả, số nhiều.',
        12:'Hoàn thành Listening Part 1 (10 câu), Reading Passage 1 (13 câu) và Speaking Part 1 (5 phút).',
        13:'Mô tả đúng thứ tự một quy trình và viết 3 câu so sánh số liệu.',
        14:'Chọn đáp án đúng cho 8 câu Listening MCQ và giải thích lý do loại distractor.',
        15:'Nói 1–1.5 phút về một chuyến đi theo khung Who–Where–What–Feeling.',
        16:'Ghép 4–5 tiêu đề với đoạn văn dựa trên main idea, không dựa vào từ trùng.',
        17:'Điền đúng 6 vị trí trên bản đồ và mô tả đường đi bằng giới từ chỉ hướng.',
        18:'Nói 1 phút về thay đổi nơi công cộng, dùng was replaced by / was expanded.',
        19:'Ghép 5–6 thông tin với đúng người nói và nêu dấu hiệu đồng ý / phản đối.',
        20:'Tìm 5 thông tin trong bài và chuyển thành 5 câu phức bằng Although, Which hoặc Because.',
        21:'Trình bày món đồ công nghệ yêu thích và trả lời 3 câu hỏi Part 3 có lý do.',
        22:'Viết một đoạn PEEL 80–100 từ về thói quen ngủ, có Point, Explain, Example, Link.',
        23:'Hoàn thành 20 câu Listening Part 1–2 và đạt mục tiêu 14–16 câu đúng.',
        24:'Hoàn thành Listening P1–P2, Reading P1–P2, một đoạn PEEL và Speaking P1–P2.',
        25:'Hoàn thành 3 bài Listening Pick from a List và chọn đủ 2 đáp án mỗi bài.',
        26:'Điền 10 chỗ trống trong Listening Part 4, ưu tiên đạt 5–6 câu dễ.',
        27:'Nói 1–2 phút về một loài vật hoặc nơi thiên nhiên, rồi nêu 2 cách bảo vệ.',
        28:'Lập dàn ý Opinion Essay 4 đoạn và viết mở bài cùng một thân bài rõ luận điểm.',
        29:'Viết Task 1 Line/Bar tối thiểu 150 từ, có Overview và so sánh số liệu chính.',
        30:'Viết đoạn Opinion 120–150 từ về truyền thông, dùng dẫn chứng và ý kiến cân bằng.',
        31:'Hoàn thành Reading Sprint 60 phút, ưu tiên câu dễ và rà soát câu bỏ trống.',
        32:'Hoàn thành Listening Sprint 30 phút, đạt mục tiêu 23/40 và soát chính tả.',
        33:'Hoàn thành mini-test trên máy, thao tác highlight, ghi chú và chia màn hình chính xác.',
        34:'Làm Mini-Boss Listening + Reading + Writing có bấm giờ và ghi lỗi cần sửa.',
        35:'Sửa ít nhất 3 lỗi cá nhân về R/L, Map/Process và nộp lại bản Revive.',
        36:'Hoàn thành đánh giá cuối khóa 4 kỹ năng và xác định mục tiêu band tiếp theo.'
    };

    const FOUNDATION_B1_TFNG_QUESTIONS = {
        2:[{id:1,text:'The community club is at 13 Maple Street.',answer:'TRUE'},{id:2,text:'The photography class starts at half past six on Friday.',answer:'FALSE'},{id:3,text:'The club has a swimming pool.',answer:'NOT GIVEN'}],
        3:[{id:1,text:'The student plans the week on Sunday evening.',answer:'TRUE'},{id:2,text:'The student never studies in the library.',answer:'FALSE'},{id:3,text:'The university timetable is available online.',answer:'NOT GIVEN'}],
        4:[{id:1,text:'The morning course begins at 9:15.',answer:'TRUE'},{id:2,text:'The afternoon workshop finishes at 2:30.',answer:'FALSE'},{id:3,text:'The library tour lasts one hour.',answer:'NOT GIVEN'}],
        5:[{id:1,text:'The lesson is on Thursday, not Tuesday.',answer:'TRUE'},{id:2,text:'The final reservation is for the first floor.',answer:'FALSE'},{id:3,text:'The room reservation includes breakfast.',answer:'NOT GIVEN'}],
        6:[{id:1,text:'The designer organises tasks in the morning.',answer:'TRUE'},{id:2,text:'Cycling makes the designer feel more tired.',answer:'FALSE'},{id:3,text:'The designer works for a company with 20 employees.',answer:'NOT GIVEN'}],
        7:[{id:1,text:'Students may borrow up to five books for two weeks.',answer:'TRUE'},{id:2,text:'The modern reading area opened in 2018.',answer:'FALSE'},{id:3,text:'The library charges a late-return fee.',answer:'NOT GIVEN'}],
        8:[{id:1,text:'The Riverside Hotel has 25 rooms.',answer:'TRUE'},{id:2,text:'The reception desk closes at 10:00.',answer:'FALSE'},{id:3,text:'The hotel serves breakfast from 7:00.',answer:'NOT GIVEN'}],
        9:[{id:1,text:'The speaker lives near a bus stop.',answer:'TRUE'},{id:2,text:'Traffic is quiet at rush hour.',answer:'FALSE'},{id:3,text:'The speaker has lived in the suburbs for ten years.',answer:'NOT GIVEN'}],
        10:[{id:1,text:'The bicycle-sharing scheme aims to reduce traffic congestion.',answer:'TRUE'},{id:2,text:'Users need a paper ticket to unlock a bicycle.',answer:'FALSE'},{id:3,text:'The mobile application is available in five languages.',answer:'NOT GIVEN'}],
        11:[{id:1,text:'The hotel address is 15 Green Lane.',answer:'TRUE'},{id:2,text:'The course fee went down from 35 pounds to 25 pounds.',answer:'FALSE'},{id:3,text:'The caller booked a single room.',answer:'NOT GIVEN'}],
        12:[{id:1,text:'The Reading passage asks candidates to identify True, False or Not Given facts.',answer:'TRUE'},{id:2,text:'The Mastery badge requires a score of 70 percent.',answer:'FALSE'},{id:3,text:'The mock test lasts exactly two hours.',answer:'NOT GIVEN'}],
        13:[{id:1,text:'The flour process begins with grain entering a mill.',answer:'TRUE'},{id:2,text:'The bar chart shows bicycle use falling every year.',answer:'FALSE'},{id:3,text:'The mill is located beside a river.',answer:'NOT GIVEN'}],
        14:[{id:1,text:'Advance booking is required for the free guided tour.',answer:'TRUE'},{id:2,text:'The museum café closes at six.',answer:'FALSE'},{id:3,text:'The museum has a gift shop.',answer:'NOT GIVEN'}],
        15:[{id:1,text:'The speaker travelled to Da Nang with three friends.',answer:'TRUE'},{id:2,text:'The weather stayed sunny throughout the trip.',answer:'FALSE'},{id:3,text:'The group travelled by train.',answer:'NOT GIVEN'}],
        16:[{id:1,text:'The second paragraph explains how shared tools reduce costs.',answer:'TRUE'},{id:2,text:'The third paragraph says that water is always plentiful.',answer:'FALSE'},{id:3,text:'The gardens open to visitors at 8 a.m.',answer:'NOT GIVEN'}],
        17:[{id:1,text:'The computer room is next to the main lecture theatre.',answer:'TRUE'},{id:2,text:'The garden is beside the main entrance.',answer:'FALSE'},{id:3,text:'The building has three lifts.',answer:'NOT GIVEN'}],
        18:[{id:1,text:'A modern transport hub replaced the old bus station.',answer:'TRUE'},{id:2,text:'The town square became smaller after the changes.',answer:'FALSE'},{id:3,text:'The pedestrian bridge is 200 metres long.',answer:'NOT GIVEN'}],
        19:[{id:1,text:'Anna thinks outdoor classes are more engaging than classroom lectures.',answer:'TRUE'},{id:2,text:'Both speakers prefer long written examinations.',answer:'FALSE'},{id:3,text:'The speakers study at the same university.',answer:'NOT GIVEN'}],
        20:[{id:1,text:'Some employees say that working from home improves concentration.',answer:'TRUE'},{id:2,text:'The report recommends that every worker return to the office full-time.',answer:'FALSE'},{id:3,text:'The report names a company that uses hybrid work.',answer:'NOT GIVEN'}],
        21:[{id:1,text:'Smartphones can support navigation and online banking.',answer:'TRUE'},{id:2,text:'Excessive screen use always improves sleep quality.',answer:'FALSE'},{id:3,text:'The passage recommends a specific phone brand.',answer:'NOT GIVEN'}],
        22:[{id:1,text:'A consistent routine may help students feel less tired.',answer:'TRUE'},{id:2,text:'Notifications cannot interrupt sleep.',answer:'FALSE'},{id:3,text:'The passage recommends sleeping for exactly eight hours.',answer:'NOT GIVEN'}],
        23:[{id:1,text:'The exhibition opens at 10:30.',answer:'TRUE'},{id:2,text:'The meeting place stayed the same throughout the interview.',answer:'FALSE'},{id:3,text:'The group ticket costs 12 pounds.',answer:'NOT GIVEN'}],
        24:[{id:1,text:'The mid-course test includes Listening Parts 1 and 2.',answer:'TRUE'},{id:2,text:'Students can unlock Month 3 with a score of 60 percent.',answer:'FALSE'},{id:3,text:'The test is held on a Saturday.',answer:'NOT GIVEN'}],
        25:[{id:1,text:'The registration form asks students about their learning goals.',answer:'TRUE'},{id:2,text:'Online support is available for only one course.',answer:'FALSE'},{id:3,text:'The local tutor has taught for 15 years.',answer:'NOT GIVEN'}],
        26:[{id:1,text:'Wildlife corridors help animals move between habitats.',answer:'TRUE'},{id:2,text:'Urban development always makes habitats larger.',answer:'FALSE'},{id:3,text:'The local cooperation project began in 2020.',answer:'NOT GIVEN'}],
        27:[{id:1,text:'Coral reefs support many marine species.',answer:'TRUE'},{id:2,text:'Rising sea temperatures help protect coral reefs.',answer:'FALSE'},{id:3,text:'The national park covers 50 square kilometres.',answer:'NOT GIVEN'}],
        28:[{id:1,text:'Some researchers think social media reduces face-to-face interaction.',answer:'TRUE'},{id:2,text:'The passage supports an absolute ban on social media.',answer:'FALSE'},{id:3,text:'The researchers surveyed 500 teenagers.',answer:'NOT GIVEN'}],
        29:[{id:1,text:'Public bus use increased steadily between 2018 and 2022.',answer:'TRUE'},{id:2,text:'Cycling was the most popular transport option in every year.',answer:'FALSE'},{id:3,text:'The chart includes data from 2023.',answer:'NOT GIVEN'}],
        30:[{id:1,text:'Users should check a source before reposting a story.',answer:'TRUE'},{id:2,text:'Rumours usually spread more slowly than verified information.',answer:'FALSE'},{id:3,text:'The passage names a social media platform.',answer:'NOT GIVEN'}],
        31:[{id:1,text:'Answers in the first Reading passage usually follow the text order.',answer:'TRUE'},{id:2,text:'The third passage should be completed without a time limit.',answer:'FALSE'},{id:3,text:'Candidates should spend exactly five minutes checking spelling.',answer:'NOT GIVEN'}],
        32:[{id:1,text:'Listening Part 3 contains a discussion between several speakers.',answer:'TRUE'},{id:2,text:'Listening Part 4 is a conversation between two friends.',answer:'FALSE'},{id:3,text:'The test uses headphones supplied by the centre.',answer:'NOT GIVEN'}],
        33:[{id:1,text:'Candidates can highlight useful words in the computer test interface.',answer:'TRUE'},{id:2,text:'The passage says that candidates should never take notes.',answer:'FALSE'},{id:3,text:'The computer test uses a blue screen background.',answer:'NOT GIVEN'}],
        34:[{id:1,text:'The Mini-Boss includes Listening, Reading and Writing.',answer:'TRUE'},{id:2,text:'Reading answers do not need evidence from the passage.',answer:'FALSE'},{id:3,text:'Candidates receive their score within one day.',answer:'NOT GIVEN'}],
        35:[{id:1,text:'A personal error log can separate vocabulary, grammar and listening mistakes.',answer:'TRUE'},{id:2,text:'Candidates should ignore word limits when transferring answers.',answer:'FALSE'},{id:3,text:'The map task contains six locations.',answer:'NOT GIVEN'}],
        36:[{id:1,text:'The final mock exam assesses all four IELTS skills.',answer:'TRUE'},{id:2,text:'Speaking is evaluated only for pronunciation.',answer:'FALSE'},{id:3,text:'The B2 Intensive course lasts six months.',answer:'NOT GIVEN'}]
    };

    const FOUNDATION_B1_PARAPHRASE_PAIRS = {
        2:[['full name','first and last name'],['monthly fee','monthly payment']],
        3:[['plan my week','organise my week'],['prepare for seminars','get ready for seminars']],
        4:[['short break','brief rest'],['valid student card','current student ID']],
        5:[['actually','in fact'],['final reservation','confirmed booking']],
        6:[['manage my time','organise my schedule'],['divide it into smaller parts','break it into smaller tasks']],
        7:[['borrow books','take books home for a short time'],['original building','first library building']],
        8:[['per night','for each night'],['report any delay','tell the hotel about a late arrival']],
        9:[['convenient location','easy-to-reach place'],['cozy neighbourhood','comfortable local area']],
        10:[['reduce traffic congestion','make traffic less crowded'],['mobile application','phone app']],
        11:[['course fee','class cost'],['final answer','last confirmed answer']],
        12:[['passing score','minimum score to pass'],['review their errors','check and correct their mistakes']],
        13:[['gradual rise','slow increase'],['busiest month','month with the highest figure']],
        14:[['advance booking','reservation made earlier'],['vegetarian meals','meals without meat']],
        15:[['memorable trip','unforgettable journey'],['unexpected storm','storm that came as a surprise']],
        16:[['shared tools','tools used by everyone'],['limited water supplies','small amount of available water']],
        17:[['opposite the entrance','across from the entrance'],['adjacent to','next to']],
        18:[['was replaced by','was removed and a new one was built'],['was expanded','was made larger']],
        19:[['more engaging','more interesting'],['improve confidence','help people feel more confident']],
        20:[['improves concentration','helps people focus'],['face-to-face communication','direct conversation in person']],
        21:[['communicate instantly','send messages immediately'],['support navigation','help people find their way']],
        22:[['consistent routine','regular daily pattern'],['interrupt sleep','stop someone sleeping well']],
        23:[['group ticket','ticket for several people'],['meeting place','place where people meet']],
        24:[['unlock Month 3','open access to Month 3'],['score of 70 percent','minimum mark needed to pass']],
        25:[['local tutor','teacher from the area'],['learning goals','things a student wants to achieve']],
        26:[['wildlife corridors','safe routes between animal habitats'],['divide habitats','separate natural living areas']],
        27:[['support many marine species','provide homes for many sea animals'],['threaten these ecosystems','put these natural systems at risk']],
        28:[['face-to-face interaction','in-person communication'],['careful supervision','close adult guidance']],
        29:[['increased steadily','grew at a regular rate'],['rose sharply','went up quickly']],
        30:[['verified information','information checked as true'],['reposting a story','sharing a story again']],
        31:[['follow the order of the text','appear in the same sequence as the passage'],['strict time limits','fixed time boundaries']],
        32:[['a discussion between several speakers','a conversation involving a group'],['signposting language','words that show the next idea']],
        33:[['highlight useful words','mark important words'],['divide the screen','show two parts of the screen at once']],
        34:[['under timed conditions','with a time limit'],['revise weak sections','practise the parts that need work']],
        35:[['error log','record of mistakes'],['fixed starting point','set place where a route begins']],
        36:[['assesses all four IELTS skills','checks Listening, Reading, Writing and Speaking'],['band target','score a student aims to reach']]
    };

    const FOUNDATION_B1_BOSS_PROMPTS = {
        12:'Complete the linked Listening Part 1 form and Reading Passage 1 questions, then record a 5-minute Speaking Part 1 interview. Submit all three results for the Foundation checkpoint.',
        24:'Complete the linked Listening Parts 1–2 and Reading Passages 1–2, write one PEEL paragraph, then complete the Speaking Part 1–2 prompts. Submit the four skill results for the mid-course checkpoint.',
        34:'Complete the selected Listening and Reading sections under timed conditions, then write one Task 1 or Task 2 response. Submit the three results and use the Error Log to mark one priority fix.',
        36:'Complete the linked final Listening and Reading sections, one Writing task and a 5-minute Speaking interview. Submit all four skill results and state your next band goal.'
    };
    const FOUNDATION_B1_BOSS_INSTRUCTIONS = {
        12:'Làm lần lượt Listening Part 1, Reading Passage 1 và phỏng vấn Speaking Part 1; hoàn tất đủ ba phần để được chấm Boss Fight.',
        24:'Làm Listening P1–P2 và Reading P1–P2, viết một đoạn PEEL rồi hoàn thành Speaking P1–P2; nộp đủ kết quả để nhận feedback giữa khóa.',
        34:'Làm có bấm giờ các phần Listening và Reading được giao, viết một bài Writing ngắn, sau đó ghi một lỗi ưu tiên vào Error Log.',
        36:'Hoàn thành phần Listening, Reading, Writing và phỏng vấn Speaking cuối khóa; nộp đủ kết quả để giáo viên chốt đầu ra.'
    };
    const FOUNDATION_B1_BOSS_CRAFTING = {
        12:[['Bước 1: Làm quen cấu trúc đề','Xác định số câu và thời gian cho Listening Part 1, Reading Passage 1 và Speaking Part 1.'],['Bước 2: Kiểm tra trước Boss Fight','Ôn cách ghi chính tả/số, tìm bằng chứng TFNG và trả lời câu hỏi cá nhân ngắn.']],
        24:[['Bước 1: Kết nối ba kỹ năng','Rà đáp án Listening P1–P2, tìm bằng chứng Reading P1–P2 và lập PEEL theo chủ đề đã học.'],['Bước 2: Chuẩn bị phần nói','Dùng Direct Answer + Reason cho Speaking P1 và mở rộng câu trả lời Part 2 bằng một ví dụ.']],
        34:[['Bước 1: Chọn chiến thuật làm bài','Đọc chỉ dẫn, chia thời gian cho Listening/Reading và đánh dấu câu cần quay lại.'],['Bước 2: Chuẩn bị Error Log','Sau phần thi, phân loại lỗi chính tả, bằng chứng đọc và cấu trúc Writing để chọn bài cần Revive.']],
        36:[['Bước 1: Rà checklist bốn kỹ năng','Chuẩn bị chiến thuật cho Listening, Reading, Writing và Speaking; kiểm tra thời gian và thiết bị.'],['Bước 2: Xác định mục tiêu đầu ra','Đối chiếu kết quả với band mục tiêu và ghi một ưu tiên học tập cho khóa tiếp theo.']]
    };
    const FOUNDATION_B1_COMBAT_PROMPTS = {
        2:'You are joining a community club. Complete a short registration form with your full name, phone number, photography class, lesson time and monthly fee. Use the details from the lesson.',
        3:'Answer these six Speaking Part 1 questions about education: What are you studying? What is your weekly timetable like? Which subject do you enjoy? Where do you study? Who do you study with? How do you revise vocabulary?',
        4:'Complete 10 note or table gaps using no more than two words for each answer. Check the course times, dates and room details.',
        5:'Write the final corrected answer for five booking details after checking where the speaker changes or corrects information. Explain one correction.',
        6:'Answer two Part 1 questions about work and leisure using When, If or Although. Then write a 60–80-word paragraph about how you organise a busy week.',
        7:'Answer seven True / False / Not Given statements about the library. Give one short text reference as evidence for each answer.',
        8:'Complete 10 hotel booking gaps. Include the room price, reception hours, room location, guest name and arrival information.',
        9:'Speak for 1–1.5 minutes about your hometown or accommodation. Use this order: location, one feature you like, one problem, and a comparison with another place.',
        10:'Answer eight short-answer questions about the bicycle-sharing scheme. Use words from the passage and keep within each answer limit.',
        11:'Complete 10 Listening Part 1 answers. Check names, dates, numbers and spelling, then shadow three difficult phrases.',
        13:'Describe the stages in the process diagram in order, then write 80–120 words comparing the main figures in the chart.',
        14:'Complete eight Listening multiple-choice questions. For each answer, note the signpost or corrected detail that helped you choose.',
        15:'Speak for 1–1.5 minutes about a memorable trip. Use these prompts: who went with you, where you went, what happened, and how you felt.',
        16:'Match four or five headings to the community-garden paragraphs. Underline each paragraph main idea before choosing.',
        17:'Label six places on the map, then give a short route from reception using at least four direction phrases.',
        18:'Describe one change to a public place in your town. Say what was replaced or expanded and give four clear sentences.',
        19:'Match five or six statements to the correct speaker. Mark the words that show agreement, disagreement or preference.',
        20:'Find five details in the passage and rewrite each as a complex sentence using Although, Which or Because.',
        21:'Describe a useful piece of technology, then answer the three Part 3 questions about its benefits, risks and future use.',
        22:'Write an 80–100-word PEEL paragraph about how sleep habits affect students. Include a point, explanation, example and link.',
        23:'Complete 20 Listening Part 1–2 questions under timed conditions. Review the answer changes and aim for 14–16 correct.',
        25:'Complete three Listening Pick-from-a-List tasks. Choose two answers each time and reject distractors from the same topic group.',
        26:'Complete 10 Listening Part 4 note-completion gaps. Prioritise the signposted answers and check word forms.',
        27:'Speak for 1–2 minutes about an animal or natural place. Describe it, explain one threat and suggest two ways to protect it.',
        28:'Plan a four-paragraph opinion essay about social media. Write the introduction and one body paragraph with a clear reason and example.',
        29:'Write a 150-word Task 1 report on the transport chart. Include a two-sentence overview and compare the main trends.',
        30:'Write an approximately 250-word opinion essay about social media and society. State your position, support it with examples and discuss one counterpoint.',
        31:'Complete a 60-minute Reading sprint. Follow passage order, do easier questions first and use the final review time for unanswered items.',
        32:'Complete a 30-minute Listening sprint. Aim for 23/40, then check spelling, plural endings and number formats.',
        33:'Complete a computer-based mini-test. Practise highlighting, taking notes, splitting the screen and scrolling without losing your place.',
        35:'Choose three errors from your Error Log. Correct each one, explain why it was wrong and write a short plan to avoid repeating it.'
    };

    const FOUNDATION_B1_LOOT_NOTES = {
        1: ['(n phr.) lịch trình bận rộn', '(v phr.) di chuyển đi làm', '(v phr.) thư giãn sau khi học', '(v phr.) chi tiêu đúng ngân sách', '(v phr.) giữ cân bằng công việc–cuộc sống'],
        2: ['(n phr.) họ và tên', '(n phr.) số điện thoại', '(n phr.) lớp nhiếp ảnh', '(n phr.) học phí tháng', '(n phr.) quầy đăng ký'],
        3: ['(n phr.) thời khóa biểu học kỳ', '(v phr.) lên kế hoạch tuần', '(v phr.) chuẩn bị cho hội thảo', '(v phr.) thảo luận ý khó', '(v phr.) ôn từ vựng'],
        4: ['(n phr.) giờ nghỉ ngắn', '(n phr.) buổi thực hành chiều', '(n phr.) thẻ sinh viên hợp lệ', '(n phr.) phòng máy tính', '(n phr.) văn phòng hành chính'],
        5: ['(n phr.) ngày 13, không phải ngày 30', '(adv phr.) thật ra, buổi học', '(phr.) xin lỗi, ý tôi là', '(v phr.) từng thích hơn', '(n phr.) lượt đặt chỗ cuối cùng'],
        6: ['(v phr.) quản lý thời gian', '(v phr.) trả lời email', '(v phr.) chia thành phần nhỏ', '(v phr.) hoàn thành nhiệm vụ sáng tạo', '(v phr.) giúp tôi thư giãn'],
        7: ['(v phr.) mượn sách', '(n phr.) khu vực đọc sách', '(n phr.) thẻ hợp lệ', '(n phr.) tòa nhà ban đầu', '(n phr.) sách trực tuyến'],
        8: ['(prep phr.) mỗi đêm', '(n phr.) quầy lễ tân', '(adj phr.) hướng ra vườn', '(phr.) đứng tên', '(v phr.) báo bất kỳ sự chậm trễ nào'],
        9: ['(n) quê hương', '(adj phr.) vị trí thuận tiện', '(n phr.) khu dân cư ấm cúng', '(n phr.) giờ cao điểm', '(n phr.) không gian ngoài trời'],
        10: ['(n phr.) chương trình chia sẻ xe đạp', '(v phr.) giảm ùn tắc giao thông', '(n phr.) làn đường xe đạp', '(n phr.) ứng dụng điện thoại', '(adj.) thuộc nông thôn'],
        11: ['(n phr.) địa chỉ khách sạn', '(n phr.) cuộc hẹn đã xác nhận', '(n phr.) học phí khóa học', '(n phr.) câu trả lời cuối cùng', '(v phr.) tránh lỗi đánh vần'],
        12: ['(n phr.) bài nghe thử', '(n phr.) dạng điền biểu mẫu', '(n phr.) đoạn đọc', '(n phr.) nhiệm vụ nói', '(n phr.) huy hiệu thành thạo'],
        13: ['(v phr.) đi vào cối xay', '(n phr.) mức tăng dần', '(adj phr.) tháng bận rộn nhất', '(n phr.) các giai đoạn chính', '(v phr.) được kiểm tra trước khi giao'],
        14: ['(n phr.) đặt trước', '(n phr.) các bữa ăn chay', '(n phr.) câu trả lời đầu tiên', '(n phr.) giờ đóng cửa buổi tối', '(n phr.) chuyến tham quan có hướng dẫn'],
        15: ['(adj phr.) đáng nhớ', '(n phr.) cơn bão bất ngờ', '(n phr.) hải sản địa phương', '(adj phr.) cảm thấy thư thái', '(v phr.) đi du lịch lần nữa'],
        16: ['(n phr.) vườn cộng đồng', '(n phr.) dụng cụ dùng chung', '(n phr.) lượng nước hạn chế', '(v phr.) do cư dân quản lý', '(n) sự tham gia của cộng đồng'],
        17: ['(prep phr.) đối diện lối vào', '(v phr.) rẽ phải', '(adj.) liền kề', '(prep phr.) ở cuối xa nhất', '(prep phr.) giữa quầy và thang máy'],
        18: ['(n phr.) đầu mối giao thông', '(n phr.) cầu đi bộ', '(n phr.) không gian công cộng', '(n phr.) trung tâm lịch sử', '(n phr.) bãi đỗ xe đạp'],
        19: ['(n phr.) lớp học ngoài trời', '(n phr.) hoạt động thực hành', '(n phr.) bài thi viết', '(n phr.) dự án nhóm', '(adj.) mang tính lý thuyết'],
        20: ['(n phr.) mô hình làm việc linh hoạt', '(v phr.) làm việc tại nhà', '(n phr.) giao tiếp trực tiếp', '(n phr.) hình thức kết hợp', '(v phr.) làm việc từ xa'],
        21: ['(v phr.) giao tiếp tức thì', '(v) hỗ trợ định vị', '(n phr.) việc sử dụng màn hình', '(n phr.) điện thoại cố định', '(adj.) có trách nhiệm'],
        22: ['(v phr.) hỗ trợ sự tập trung', '(n phr.) thói quen ổn định', '(n phr.) thông báo làm gián đoạn giấc ngủ', '(n phr.) thời gian sử dụng màn hình', '(n phr.) thói quen ngủ'],
        23: ['(n phr.) giờ mở cửa triển lãm', '(n phr.) vé nhóm', '(n phr.) địa điểm gặp mặt', '(n phr.) ga đường sắt', '(n phr.) 30 giây'],
        24: ['(n phr.) bài kiểm tra giữa khóa', '(n phr.) Listening Part 1', '(n phr.) hai đoạn đầu', '(n phr.) đoạn văn PEEL', '(n phr.) 70 phần trăm'],
        25: ['(n phr.) lựa chọn buổi sáng', '(n phr.) gia sư địa phương', '(n phr.) hỗ trợ trực tuyến', '(n phr.) mục tiêu học tập', '(v phr.) khớp với ý chính'],
        26: ['(n phr.) môi trường sống tự nhiên', '(n phr.) sự phát triển đô thị', '(n phr.) hành lang sinh thái', '(n phr.) ngôn ngữ báo hiệu ý', '(n phr.) sự hợp tác địa phương'],
        27: ['(n phr.) rạn san hô', '(n phr.) nhiệt độ tăng', '(n phr.) vườn quốc gia', '(n phr.) giáo dục cộng đồng', '(n phr.) môi trường ven biển'],
        28: ['(n phr.) tương tác trực tiếp', '(adj phr.) thông tin đã xác minh', '(n phr.) nội dung có hại', '(n phr.) lệnh cấm tuyệt đối', '(v phr.) nêu quan điểm'],
        29: ['(v phr.) tăng đều đặn', '(v phr.) tăng mạnh', '(phr.) trước khi phục hồi', '(adj phr.) ít phổ biến nhất', '(adj phr.) tăng trưởng liên tục'],
        30: ['(adj phr.) thông tin đã xác minh', '(v phr.) đăng lại một bài viết', '(n phr.) hình ảnh trực tuyến', '(n phr.) hiểu biết truyền thông', '(n phr.) giảm hiểu lầm'],
        31: ['(v phr.) theo đúng thứ tự', '(n phr.) giới hạn thời gian nghiêm ngặt', '(v phr.) làm câu dễ trước', '(n phr.) thời gian dành cho ôn soát', '(adj.) chưa biết'],
        32: ['(n phr.) dạng điền biểu mẫu', '(n phr.) bài độc thoại cung cấp thông tin', '(n phr.) thảo luận giữa nhiều người nói', '(n phr.) ngôn ngữ báo hiệu ý', '(n phr.) 23 câu đúng'],
        33: ['(v phr.) tô sáng từ hữu ích', '(v phr.) ghi chú', '(n phr.) cách viết chính xác', '(v phr.) chia màn hình', '(n phr.) bài kiểm tra ngắn'],
        34: ['(n phr.) điều kiện có giới hạn thời gian', '(n phr.) chính tả và số liệu', '(n phr.) bằng chứng trong bài đọc', '(n phr.) kết luận rõ ràng', '(v phr.) sửa các phần yếu'],
        35: ['(n phr.) nhật ký lỗi sai', '(n phr.) lỗi bỏ đuôi -s', '(n phr.) giới hạn số từ', '(n phr.) điểm bắt đầu cố định', '(n phr.) thứ tự chuyển đổi'],
        36: ['(n phr.) bài thi thử cuối khóa', '(n phr.) mục tiêu band', '(n phr.) mức độ đáp ứng đề', '(n phr.) độ trôi chảy, từ vựng, ngữ pháp và phát âm', '(n phr.) bước đệm lên B2']
    };

    function buildFoundationB1Stages(s, info, topicTag) {
        const briefs = {
            1: ['Despite having a hectic schedule at university, Minh always tries to set aside thirty minutes every morning to exercise.', 'Many office workers in big cities have to commute to work for over an hour, which often leaves them feeling exhausted.', 'Listening to acoustic music is my favorite way to unwind after studying and forget about deadlines.', 'Cooking at home takes more time than ordering food online, but it helps students stick to a budget.', 'People who maintain a work-life balance tend to be more productive and less stressed.'],
            2: ['The community club is located at 13 Maple Street, postcode M13 8AP.', 'Members can register at the registration desk with their full name and telephone number.', 'The evening photography class starts at half past six on Wednesday.', 'Please spell the trainer name carefully because it is written as Lee, not Leigh.', 'The monthly fee is thirty pounds and must be paid before the first session.'],
            3: ['My semester timetable changes every term, so I plan my week on Sunday evening.', 'I usually spend extra time in the library to prepare for seminars and assignments.', 'My favourite subject is education because it helps me understand how people learn.', 'I enjoy studying with classmates because we can discuss difficult ideas.', 'At the end of the term, I revise vocabulary from my lessons regularly.'],
            4: ['The morning course begins at 9:15 and includes a short break after the first lecture.', 'The afternoon workshop finishes at 3:30, followed by a guided library tour.', 'Students must register by 14 May and bring a valid student card.', 'The computer laboratory is available from Monday to Friday.', 'The final timetable is posted outside the administration office.'],
            5: ['I thought the appointment was at three o?clock, but my teacher corrected me.', 'Actually, the lesson is on Thursday, not Tuesday.', 'Sorry, I mean the 13th, because the 30th is after the weekend.', 'I used to prefer evening classes, although now I attend in the morning.', 'The final reservation is for a room on the second floor.'],
            6: ['I work as a freelance designer and usually manage my time from home.', 'In the morning, I respond to emails and organise tasks for the coming week.', 'When I have a difficult project, I divide it into smaller parts.', 'Although overtime can be tiring, I enjoy the chance to complete creative assignments.', 'My favourite leisure activity is cycling because it helps me relax.'],
            7: ['The local library opens earlier on weekdays than it does at weekends.', 'Students can borrow books, up to five for two weeks.', 'A modern reading area was added in 2019.', 'The original building is not open to the public on Mondays.', 'Visitors need a valid card to borrow books, but no evidence is given that online books are more popular.'],
            8: ['The Riverside Hotel has 25 rooms and charges 80 pounds per night.', 'The reception desk is open from 7:00 until 11:00 and is opposite the lift.', 'A garden-facing room is available on the third floor and is quieter.', 'The booking is under the name Marshall, with the postcode TN4 8BX.', 'Guests should report any delay by telephone before 6:30 p.m.'],
            9: ['My hometown is more crowded in the centre than it is near the river.', 'My house is in a convenient location close to the bus stop.', 'We live in a cozy neighbourhood and know many of our neighbours.', 'There are several peaceful parks, although traffic can be noisy at rush hour.', 'The suburbs are less expensive and offer more outdoor space.'],
            10: ['A bicycle-sharing scheme was introduced to reduce traffic congestion.', 'The number of users increased after safe cycle paths were built.', 'Participants can unlock a bicycle with a mobile application.', 'Short journeys are cheaper than using a taxi during busy periods.', 'The program has not been extended to rural areas yet.'],
            11: ['The speaker gave the hotel address as 15 Green Lane.', 'She confirmed that the appointment was on the 30th, not the 13th.', 'The course fee increased from 25 pounds to 35 pounds.', 'A final answer was provided after a short pause and correction.', 'The caller repeated her name slowly to avoid spelling mistakes.'],
            12: ['The first mock listening passage contains ten short form-completion questions.', 'The reading passage asks students to identify facts that are true, false or not given.', 'The speaking task focuses on personal questions about daily life and study.', 'Students need to review their errors before moving to the next month.', 'The passing score is 70 percent and the Mastery badge requires 80 percent.'],
            13: ['The diagram shows grain entering a mill before it becomes flour.', 'A bar chart records a gradual rise in bicycle use between 2018 and 2022.', 'The busiest month is March, while the lowest value is recorded in November.', 'The process has three main stages: preparation, heating and packaging.', 'An arrow indicates that final products are checked before delivery.'],
            14: ['According to the speaker, the library opens on weekdays at 8:30.', 'The guided tour is free, but advance booking is required.', 'The museum café offers vegetarian meals and closes at five.', 'Although the first answer mentions Sunday, the announcement later confirms Saturday.', 'None of the options describes the evening closing time correctly.'],
            15: ['My most memorable trip was to Da Nang with three friends.', 'We stayed near the beach and visited the Marble Mountains.', 'The weather was hot, but we enjoyed local seafood every evening.', 'One unexpected storm changed our plans and made the journey exciting.', 'The experience left me feeling relaxed and eager to travel again.'],
            16: ['The first paragraph introduces the main purpose of urban community gardens.', 'The second explains how shared tools reduce individual costs.', 'The third paragraph describes problems with limited water supplies.', 'The fourth compares gardens managed by schools and those managed by residents.', 'The final section argues that community involvement is essential.'],
            17: ['The library is opposite the entrance and next to the café.', 'Turn right after reception and continue to the end of the corridor.', 'The computer room is adjacent to the main lecture theatre.', 'The garden is at the far end of the building, behind the cafeteria.', 'The exit is between the information desk and the lift.'],
            18: ['The old bus station was replaced by a modern transport hub.', 'A new pedestrian bridge was built across the river.', 'The town square was expanded to create more public space.', 'Several shops were moved away from the historic centre.', 'Public bicycle parking was added outside the railway station.'],
            19: ['Anna believes that outdoor classes are more engaging than lectures in a classroom.', 'Ben agrees that practical activities improve confidence.', 'Neither speaker prefers long written examinations.', 'Anna supports more frequent group projects, while Ben prefers individual study.', 'Their final recommendation is to combine practical and theoretical work.'],
            20: ['The report explains that flexible working has increased in several industries.', 'Some employees say that working from home improves concentration.', 'Other workers miss face-to-face communication with colleagues.', 'The final paragraph suggests that hybrid arrangements may benefit both groups.', 'A simple solution is to allow teams to choose which days they work remotely.'],
            21: ['Smartphones allow people to communicate instantly across long distances.', 'They can support navigation, learning and online banking.', 'However, excessive screen use may reduce attention and sleep quality.', 'In the past, people used paper maps and fixed telephones.', 'The most useful device should balance convenience with responsible use.'],
            22: ['Regular sleep can support concentration and memory in young adults.', 'Students who follow a consistent routine often feel less tired.', 'Phones in bedrooms can interrupt sleep with notifications.', 'A quiet environment and limited screen time may improve rest.', 'Therefore, improving sleep habits can benefit both health and study.'],
            23: ['The speaker announced that the exhibition would open at 10:30.', 'The second section described the cost of a group ticket.', 'Later, the interviewee changed the meeting place to the new cafe.', 'The final question asked about transport from the railway station.', 'Students should keep 30 seconds to read the next set of choices.'],
            24: ['The mid-course test includes Listening Part 1 and 2.', 'Reading questions cover the first two passages.', 'Students must write one PEEL paragraph.', 'The speaking section checks personal and short topic responses.', 'A score of 70 percent or higher unlocks the third month.'],
            25: ['The course offers a morning option, an evening option and weekend classes.', 'Most participants prefer classes taught by a local tutor.', 'Online support is available for all courses, but only one option is correct.', 'The registration form asks for availability and learning goals.', 'Students should match the main meaning rather than isolated words.'],
            26: ['The lecture explains that natural habitats provide food and shelter for wildlife.', 'Urban development can divide habitats into smaller areas.', 'Wildlife corridors allow animals to move safely between habitats.', 'The lecturer uses signposting language to introduce the problem and a possible solution.', 'The lecturer concludes that local cooperation is essential.'],
            27: ['Coral reefs support a wide variety of marine species.', 'Pollution and rising sea temperatures threaten these ecosystems.', 'A national park can limit damaging activities and protect animals.', 'Community education encourages visitors to respect wildlife.', 'Reducing plastic waste can improve coastal habitats.'],
            28: ['Some researchers argue that social media reduces face-to-face interaction.', 'Others believe online platforms help people maintain friendships and share verified information.', 'For teenagers, careful supervision can limit harmful content.', 'Clear rules may be more effective than an absolute ban.', 'The conclusion should balance both sides and state an opinion.'],
            29: ['Between 2018 and 2022, public bus use increased steadily.', 'The number of train passengers rose sharply in 2020 and then fell slightly.', 'Walking declined between 2018 and 2020 before recovering.', 'Cycling remained the least popular option in every year.', 'Overall, public transport was the only category showing continuous growth.'],
            30: ['Social media allows people to share news quickly and reach distant communities.', 'However, rumours can spread faster than verified information.', 'Users should check the source before reposting a story.', 'Young people may feel pressure to present a perfect online identity.', 'Digital skills and media literacy can reduce misunderstandings and other risks.'],
            31: ['In the first reading passage, answers usually follow the order of the text.', 'The second passage contains headings and paragraph details.', 'The third passage is more difficult and should be managed with strict time limits.', 'Complete easy question types before harder question types.', 'At least 20 minutes should remain for review and unknown answers.'],
            32: ['The first listening section includes names, numbers and addresses in a form-completion task.', 'Part 2 is usually a monologue giving information about places or events.', 'Part 3 contains a discussion between several speakers.', 'Part 4 is a short lecture with signposting language.', 'The target is 23 correct answers out of 40.'],
            33: ['The computer test interface allows students to highlight useful words.', 'Students can take notes while listening or reading, if the platform permits.', 'Candidates should copy the exact spelling for names and numbers.', 'Students must learn to divide the screen and scroll carefully.', 'A mini-test should be completed before the full mock exam.'],
            34: ['The mini-boss includes Listening, Reading and Writing under timed conditions.', 'Listening answers should be checked for spelling and numbers accuracy.', 'Reading answers require evidence from the passage.', 'Writing should follow an introduction, body and a clear conclusion.', 'Feedback must be used to revise weak sections before the final mock.'],
            35: ['A personal error log separates vocabulary, grammar and listening mistakes.', 'Repeated -s omissions should be corrected through short drills.', 'Students should check word limits before transferring Reading answers.', 'For a map, locations are described from a fixed starting point.', 'For a process, arrows show the order of transformation.'],
            36: ['The final mock exam assesses all four IELTS skills.', 'Listening and Reading results should be checked against the band target.', 'The writing task is scored for task response, cohesion, vocabulary and grammar.', 'Speaking is evaluated for fluency, vocabulary, grammar and pronunciation.', 'A completed Tier 1 is the gateway to the B2 Intensive course.']
        };
        const loot = {
            1:['hectic schedule','commute to work','unwind after studying','stick to a budget','maintain a work-life balance'],
            2:['full name','telephone number','photography class','monthly fee','registration desk'],
            3:['semester timetable','plan my week','prepare for seminars','discuss difficult ideas','revise vocabulary'],
            4:['short break','afternoon workshop','valid student card','computer laboratory','administration office'],
            5:['the 13th, because the 30th','Actually, the lesson','sorry, I mean','used to prefer','final reservation'],
            6:['manage my time','respond to emails','divide it into smaller parts','complete creative assignments','helps me relax'],
            7:['borrow books','reading area','valid card','original building','online books'],
            8:['per night','reception desk','garden-facing room','under the name','report any delay'],
            9:['my hometown','convenient location','cozy neighbourhood','rush hour','outdoor space'],
            10:['bicycle-sharing scheme','reduce traffic congestion','cycle paths','mobile application','rural areas'],
            11:['hotel address','the appointment','course fee','final answer','avoid spelling mistakes'],
            12:['mock listening','form-completion questions','reading passage','speaking task','Mastery badge'],
            13:['entering a mill','gradual rise','busiest month','main stages','checked before delivery'],
            14:['advance booking','vegetarian meals','first answer','evening closing time','guided tour'],
            15:['memorable trip','unexpected storm','local seafood','feeling relaxed','travel again'],
            16:['community gardens','shared tools','limited water','managed by residents','community involvement'],
            17:['opposite the entrance','turn right','adjacent to','at the far end','between the information desk and the lift'],
            18:['transport hub','pedestrian bridge','public space','historic centre','bicycle parking'],
            19:['outdoor classes','practical activities','written examinations','group projects','theoretical work'],
            20:['flexible working','working from home','face-to-face communication','hybrid arrangement','work remotely'],
            21:['communicate instantly','support navigation','screen use','fixed telephones','responsible use'],
            22:['support concentration','consistent routine','interrupt sleep with notifications','screen time','sleep habits'],
            23:['exhibition would open','group ticket','meeting place','railway station','30 seconds'],
            24:['mid-course test','Listening Part 1','first two passages','PEEL paragraph','70 percent'],
            25:['morning option','local tutor','online support','learning goals','match the main meaning'],
            26:['natural habitats','urban development','wildlife corridors','signposting language','local cooperation'],
            27:['coral reefs','rising sea temperatures','national park','community education','coastal habitats'],
            28:['face-to-face interaction','verified information','harmful content','absolute ban','state an opinion'],
            29:['increased steadily','rose sharply','before recovering','least popular','continuous growth'],
            30:['verified information','reposting a story','online identity','media literacy','reduce misunderstandings'],
            31:['follow the order','strict time limits','complete easy question types','remain for review','unknown answers'],
            32:['form-completion task','monologue giving information','discussion between several speakers','signposting language','23 correct answers'],
            33:['highlight useful words','take notes','exact spelling','divide the screen','a mini-test'],
            34:['timed conditions','spelling and numbers','evidence from the passage','clear conclusion','revise weak sections'],
            35:['error log','-s omission','word limits','fixed starting point','order of transformation'],
            36:['final mock exam','band target','task response','fluency, vocabulary, grammar and pronunciation','gateway to the B2 Intensive course']
        };
        const qa = FOUNDATION_B1_QA[s.b] || {};
        const crafting = s.crafting || {};
        const combat = s.combat || {};
        const craftingDirective = (String(s.detail || '').match(/Crafting:\s*([^.]*)/i) || [])[1] || '';
        const combatDirective = combat.instructions_vi || (String(s.detail || '').match(/Combat:\s*([^.]*)/i) || [])[1] || `Complete one short task about ${topicTag}.`;
        const outputContext = `${s.focus || ''} ${combatDirective}`;
        const combatSkill = combat.skill || qa.combat_skill || (
            /speaking|nói|trả lời|đóng vai|role-play/i.test(outputContext) ? 'speaking'
                : /writing|write|viết|essay|paragraph|sentence|câu đơn/i.test(outputContext) ? 'writing'
                    : /listening|nghe|dictation|điền/i.test(outputContext) ? 'listening'
                        : /reading|đọc|matching|tfng|evidence/i.test(outputContext) ? 'reading'
                            : info.skill
        );
        const speakingTask = info.tags.find(tag => tag.startsWith('speaking_'));
        const combatTask = combat.task || qa.task || (
            info.tags.includes('task1') ? 'task1'
                : combatSkill === 'speaking' ? (speakingTask || 'guided_speaking')
                    : combatSkill === 'reading' || combatSkill === 'listening' ? (info.tags[0] || 'guided_practice')
                        : 'guided_writing'
        );
        const lootNotes = FOUNDATION_B1_LOOT_NOTES[s.b] || [];
        const bossCraftingSteps = FOUNDATION_B1_BOSS_CRAFTING[s.b];
        const craftingSteps = Array.isArray(crafting.steps) ? crafting.steps : bossCraftingSteps
            ? bossCraftingSteps.map(([title, body]) => ({ title, body })) : [
            { title: 'Bước 1: Làm đúng kỹ thuật trọng tâm', body: craftingDirective || `Dùng bài đọc/nghe ở Stage 1 để tìm dữ kiện liên quan đến ${topicTag}.` },
            { title: 'Bước 2: Chuẩn bị đầu ra', body: `Thực hành đúng nhiệm vụ: ${combatDirective}.` }
        ];
        const passageArray = briefs[s.b].map((text, i) => ({ label: String(i + 1), text }));
        const questions = s.b === 1
            ? [
                { id: 1, text: 'Minh skips morning exercise whenever his university schedule gets busy.', answer: 'FALSE' },
                { id: 2, text: 'Travelling to work takes a long time for many urban workers.', answer: 'TRUE' },
                { id: 3, text: 'Ordering food online is always more expensive than eating at a restaurant.', answer: 'NOT GIVEN' }
            ]
            : (FOUNDATION_B1_TFNG_QUESTIONS[s.b] || [
                { id: 1, text: `The passage states: ${passageArray[0].text}`, answer: 'TRUE' },
                { id: 2, text: `The passage states the opposite of this fact: ${passageArray[1].text}`, answer: 'FALSE' },
                { id: 3, text: `The passage gives the exact contact details for ${topicTag}.`, answer: 'NOT GIVEN' }
            ]);
        const monthScaffold = s.b <= 12
            ? (combatSkill === 'writing' ? 'Tháng 1: dùng khung gợi ý; viết 60–80 từ và dùng ít nhất 3 Loot.' : 'Tháng 1: dùng khung gợi ý theo bước; chuẩn bị câu trả lời ngắn, rõ và có ít nhất 3 Loot.')
            : s.b <= 24
                ? (combatSkill === 'writing' ? 'Tháng 2: giảm một nửa gợi ý; viết 80–120 từ và dùng ít nhất 3 Loot.' : 'Tháng 2: giảm một nửa gợi ý; mở rộng câu trả lời nói thành khoảng 1–1.5 phút và dùng Loot phù hợp.')
                : 'Tháng 3: làm theo format IELTS, tự căn thời gian và không dựa vào khung câu có sẵn.';
        return {
            BRIEFING: {
                skill: 'reading', question_type: 'tfng',
                instructions_vi: `Đọc ${passageArray.length} câu tiếng Anh về chủ đề ${topicTag}. Xác định ý chính, lưu 5 cụm Loot và trả lời 3 câu True / False / Not Given.`,
                passage: passageArray, questions,
                loot_candidates: loot[s.b].map((text, i) => ({ text, hint: lootNotes[i] || '(phr.) cụm từ cần ôn' }))
            },
            CRAFTING: {
                steps: craftingSteps,
                paraphrase_pairs: Array.isArray(crafting.paraphrase_pairs) && crafting.paraphrase_pairs.length
                    ? crafting.paraphrase_pairs
                    : (FOUNDATION_B1_PARAPHRASE_PAIRS[s.b] || []).map(([original, paraphrase]) => ({ original, paraphrase, relation_vi: 'Đồng nghĩa' })),
                tone_note: crafting.tone_note || `Văn phong phù hợp chủ đề ${topicTag}; tập trung vào mục tiêu đầu ra của buổi.`
            },
            COMBAT: {
                skill: combatSkill,
                task: combatTask,
                instructions_vi: combat.instructions_vi || FOUNDATION_B1_BOSS_INSTRUCTIONS[s.b] || `${combatDirective}. ${['reading', 'listening'].includes(combatSkill) ? 'Ghi đáp án và bằng chứng/nghe được.' : 'Dùng ít nhất 3 cụm Loot đã lưu trong phần trả lời.'} ${monthScaffold}`,
                prompt: combat.prompt || FOUNDATION_B1_COMBAT_PROMPTS[s.b] || FOUNDATION_B1_BOSS_PROMPTS[s.b] || `${combatDirective}. Context: ${topicTag}.`,
                min_words: combat.min_words ?? (combatSkill !== 'writing' || combatTask === 'boss_assessment' ? 0 : (s.b <= 12 ? 60 : s.b <= 24 ? 80 : (/\b250\b/.test(combatDirective) ? 250 : /\b150\b/.test(combatDirective) ? 150 : 120))),
                max_words: combat.max_words ?? (combatSkill !== 'writing' ? null : s.b <= 12 ? 80 : s.b <= 24 ? 120 : (/\b150\b/.test(combatDirective) ? 180 : null)),
                min_loot_used: combat.min_loot_used ?? (['reading', 'listening'].includes(combatSkill) ? 0 : 3)
            }
        };
    }

    /**
     * Converts the landing-page SYLLABUS_DATA (foundation/intensive/mastery) into
     * Gamified LMS Tiers (Chapters/Months) and Quests (Sessions 1..36).
     */
    function buildCurriculumFromSyllabus(syllabusData) {
        if (!syllabusData || typeof syllabusData !== 'object') return { tiers: [], quests: [] };
        const COURSE_META = {
            foundation: { orderBase: 0, cefr: 'B1', band: [4.5, 5.5], contexts: ['personal', 'daily_life'] },
            intensive: { orderBase: 3, cefr: 'B2', band: [5.5, 6.5], contexts: ['social', 'work'] },
            mastery: { orderBase: 6, cefr: 'C1', band: [6.5, 7.5], contexts: ['academic', 'abstract'] }
        };
        const tiers = [];
        const quests = [];
        let prevTierId = null;

        ['foundation', 'intensive', 'mastery'].forEach(courseKey => {
            const course = syllabusData[courseKey];
            if (!course || !Array.isArray(course.months)) return;
            const meta = COURSE_META[courseKey];

            course.months.forEach(m => {
                const tierId = `${courseKey}_m${m.month}`;
                const order = meta.orderBase + m.month;
                tiers.push({
                    id: tierId,
                    order,
                    course_key: courseKey,
                    course_title: course.title,
                    course_badge: course.badge,
                    cefr: meta.cefr,
                    name: `Tháng ${m.month}`,
                    chapter_label: `${courseKey.toUpperCase()} (${meta.cefr}) · Tháng ${m.month}`,
                    band_range: meta.band,
                    contexts: meta.contexts,
                    unlock_rules: prevTierId
                        ? { type: 'boss_fight_passed', tier_id: prevTierId, min_accuracy: 0.7 }
                        : { type: 'none' },
                    syllabus_summary: m.title,
                    exit_goal: m.goal
                });

                let prevQuestId = null;
                (m.sessions || []).forEach(s => {
                    const qid = `${tierId}_b${s.b}`;
                    const inferredInfo = inferSessionMeta(s);
                    const lessonQa = courseKey === 'foundation' ? FOUNDATION_B1_QA[s.b] : null;
                    const info = lessonQa
                        ? { ...inferredInfo, skill: lessonQa.skill, tags: lessonQa.tags }
                        : inferredInfo;
                    const topicTag = s.topic_tag || (courseKey === 'foundation' ? FOUNDATION_B1_TOPIC_TAGS[s.b] || 'Daily Life' : s.topic);
                    const minAcc = info.isBoss ? 0.7 : 0.6;
                    const fluencyWarmup = courseKey === 'foundation'
                        ? (s.b === 1
                            ? 'Diagnostic Warm-up (6 phút): đọc nhanh 3 câu đơn ngắn để làm quen tốc độ; đây là buổi đầu nên chưa cần ôn bài cũ.'
                            : 'Fluency Warm-up (6 phút): đọc lại một đoạn quen thuộc của buổi trước 3 lượt có bấm giờ; dùng từ đã biết, không thêm từ mới.')
                        : '';
                    let stages = {
                        BRIEFING: {
                            skill: info.skill === 'writing' || info.skill === 'speaking' ? 'reading' : info.skill,
                            question_type: info.tags[0],
                            instructions_vi: [fluencyWarmup, 'Buổi ' + s.b + ': ' + s.detail].filter(Boolean).join(' '),
                            passage: 'Chủ đề buổi học: ' + s.topic + '. ' + s.detail,
                            questions: [
                                { id: 1, text: 'Mục tiêu chính của buổi học là: ' + s.topic, answer: 'TRUE' },
                                { id: 2, text: 'Buổi học này thuộc hình thức ' + s.mode + '.', answer: 'TRUE' }
                            ],
                            loot_candidates: [
                                { text: s.topic, hint: 'Chủ đề trọng tâm' },
                                { text: s.focus, hint: 'Kỹ năng chính' },
                                { text: info.tags[0], hint: 'Dạng bài IELTS' },
                                { text: meta.cefr + ' target', hint: 'Mục tiêu band' },
                                { text: 'Buổi ' + s.b, hint: 'Tiến độ giáo trình' }
                            ]
                        },
                        CRAFTING: {
                            steps: [
                                { title: s.topic, body: s.detail },
                                { title: 'Thực hành trên Test Bank', body: 'Mở đề ' + info.skill.toUpperCase() + ' (' + info.tags.join(', ') + ') từ Ngân hàng đề để luyện trực tiếp.' },
                                ...(Array.isArray(s.speaking_part3_questions) && s.speaking_part3_questions.length
                                    ? [{
                                        title: 'Speaking Part 3 — Thảo luận mở rộng',
                                        body: s.speaking_part3_questions.map((question, index) => `${index + 1}. ${question}`).join('\n')
                                    }]
                                    : [])
                            ],
                            paraphrase_pairs: [],
                            tone_note: s.focus
                        },
                        COMBAT: {
                            skill: 'writing',
                            task: info.tags.includes('task1') ? 'task1' : 'task2_opinion',
                            instructions_vi: 'Tổng kết Buổi ' + s.b + ': viết đoạn ngắn (≥ 60 từ) hoặc hoàn thành bài tập Test Bank liên kết.',
                            prompt: 'Tóm tắt kiến thức và viết ví dụ ứng dụng cho chủ đề: ' + s.topic,
                            min_words: 60,
                            min_loot_used: 3
                        }
                    };

                    if (courseKey === 'foundation') {
                        stages = buildFoundationB1Stages(s, info, topicTag);
                        stages.BRIEFING.instructions_vi = [fluencyWarmup, stages.BRIEFING.instructions_vi].filter(Boolean).join(' ');
                    }

                    quests.push({
                        id: qid,
                        tier_id: tierId,
                        order: s.b,
                        title: s.topic,
                        topic_tag: topicTag,
                        question_type_tags: info.tags,
                        is_side_quest: false,
                        is_boss_fight: info.isBoss,
                        unlock_condition: prevQuestId
                            ? {
                                type: 'previous_quest',
                                quest_id: prevQuestId,
                                min_accuracy: courseKey === 'foundation' ? 0 : minAcc
                            }
                            : { type: 'none' },
                        syllabus: {
                            course_key: courseKey,
                            chapter_label: `Tháng ${m.month} · Tuần ${s.w}`,
                            level_label: `Buổi ${s.b} (${s.mode})`,
                            session_label: `Buổi ${s.b} · Tuần ${s.w} (${s.mode})`,
                            duration_minutes: 90,
                            topic_combat: s.focus === 'Combat Output' || /\(Combat\)/i.test(s.topic),
                            session_focus: s.focus,
                            session_topic: s.topic,
                            session_detail: s.detail,
                            lesson_content: [fluencyWarmup, s.detail, ...(s.speaking_part3_questions || [])].filter(Boolean).join(' '),
                            learning_outcome: s.learning_outcome || (courseKey === 'foundation'
                                ? FOUNDATION_B1_OUTCOMES[s.b]
                                : `${s.focus} — Đạt ≥ ${Math.round(minAcc * 100)}% bài Test Bank / Quest`)
                        },
                        bank_requirement: { skill: info.skill, question_types: info.tags, min_accuracy: minAcc },
                        stages
                    });
                    prevQuestId = qid;
                });

                prevTierId = tierId;
            });
        });

        return { tiers, quests };
    }

    return Object.freeze({
        inferSessionMeta, buildCurriculumFromSyllabus,
        extractPartQuestionTypes, matchBankTestsForQuest, parseSubmissionAccuracy,
        evaluateBankProgressForQuest, mergeBankSubmissionsIntoProgress,
        buildReviveResubmission, applyTeacherDecision, computePlayerAnalytics,
        scoreBriefing, levelProgress, lootRequired, checkCombat, nextQuestProgress, combatXp,
        evaluateCondition, evaluateTierUnlock, computeRoadmap, canStartQuest,
        STAGES, SUBMISSION_STATUSES, LOOT_MIN, LOOT_MAX, COMBAT_MIN_LOOT_USED,
        TIERS, LEVEL_XP, levelFromXp, applySkillResult, validateQuest, findLootUsed
    });
});
