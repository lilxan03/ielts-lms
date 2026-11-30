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
 *             quest_id?:string, quest_ids?:string[], min_accuracy?:number, allow_attempted?:boolean}} unlock_condition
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
            const previous = progress && progress[c.quest_id];
            const attempted = c.allow_attempted && previous && (
                Number(previous.bank_attempts) > 0 || previous.combat_submitted === true || previous.status === 'submitted'
            );
            const met = Boolean(attempted) || isCompleted(progress, c.quest_id, min);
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
        const requestedMinLoot = combat && combat.min_loot_used != null
            ? Math.max(0, Number(combat.min_loot_used) || 0)
            : COMBAT_MIN_LOOT_USED;
        const minLoot = Math.min(requestedMinLoot, (lootItems || []).length);
        const problems_vi = [];
        if (words < minWords) problems_vi.push(`Cần tối thiểu ${minWords} từ (hiện có ${words})`);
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
                const overlap = wantedTypes.filter(wt => pTypes.includes(wt) || (wt === 'tfng' && pTypes.includes('ynng')));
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

    const FOUNDATION_B1_LOOT_NOTES = {
        1: ['(n) lịch trình bận rộn', '(v) di chuyển đi làm', '(v) thư giãn, xả hơi', '(v phr.) chi tiêu đúng ngân sách', '(v phr.) giữ cân bằng công việc–cuộc sống'],
        2: ['(n phr.) họ và tên', '(n phr.) số điện thoại', '(n phr.) lớp nhiếp ảnh', '(n phr.) học phí tháng', '(n phr.) quầy đăng ký'],
        3: ['(n phr.) thời khóa biểu học kỳ', '(v phr.) lên kế hoạch tuần', '(v phr.) chuẩn bị cho hội thảo', '(v phr.) thảo luận ý khó', '(v phr.) ôn từ vựng'],
        4: ['(n phr.) giờ nghỉ ngắn', '(n phr.) buổi thực hành chiều', '(n phr.) thẻ sinh viên hợp lệ', '(n phr.) phòng máy tính', '(n phr.) văn phòng hành chính'],
        5: ['(time phr.) lúc 3 giờ', '(adv.) thật ra', '(phr.) xin lỗi, ý tôi là', '(v phr.) từng thích hơn', '(n phr.) lượt đặt chỗ cuối'],
        6: ['(v phr.) quản lý thời gian', '(v phr.) trả lời email', '(v phr.) chia thành phần nhỏ', '(v phr.) hoàn thành nhiệm vụ sáng tạo', '(v) thư giãn'],
        7: ['(v phr.) mượn sách', '(n phr.) khu vực đọc sách', '(n phr.) thẻ hợp lệ', '(n phr.) tòa nhà ban đầu', '(n phr.) sách trực tuyến'],
        8: ['(prep phr.) mỗi đêm', '(n phr.) quầy lễ tân', '(adj phr.) hướng ra vườn', '(phr.) đứng tên', '(v phr.) báo bất kỳ sự chậm trễ nào'],
        9: ['(n) quê hương', '(adj phr.) vị trí thuận tiện', '(n phr.) khu dân cư ấm cúng', '(n phr.) giờ cao điểm', '(n phr.) không gian ngoài trời'],
        10: ['(n phr.) chương trình chia sẻ xe đạp', '(v phr.) giảm ùn tắc giao thông', '(n phr.) làn đường xe đạp', '(n phr.) ứng dụng điện thoại', '(adj.) thuộc nông thôn'],
        11: ['(n phr.) địa chỉ khách sạn', '(n) cuộc hẹn', '(n phr.) học phí khóa học', '(n phr.) câu trả lời cuối cùng', '(v) đánh vần'],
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
        22: ['(v phr.) hỗ trợ sự tập trung', '(n phr.) thói quen ổn định', '(n) thông báo', '(n phr.) thời gian sử dụng màn hình', '(n phr.) thói quen ngủ'],
        23: ['(n) triển lãm', '(n phr.) vé nhóm', '(n phr.) địa điểm gặp mặt', '(n phr.) ga đường sắt', '(n phr.) 30 giây'],
        24: ['(n phr.) bài kiểm tra giữa khóa', '(n phr.) Listening Part 1', '(n phr.) hai đoạn đầu', '(n phr.) đoạn văn PEEL', '(n phr.) 70 phần trăm'],
        25: ['(n phr.) lựa chọn buổi sáng', '(n phr.) gia sư địa phương', '(n phr.) hỗ trợ trực tuyến', '(n phr.) mục tiêu học tập', '(n phr.) nghĩa phù hợp'],
        26: ['(n phr.) môi trường sống tự nhiên', '(n phr.) sự phát triển đô thị', '(n phr.) hành lang sinh thái', '(n phr.) ngôn ngữ báo hiệu ý', '(n phr.) sự hợp tác địa phương'],
        27: ['(n phr.) rạn san hô', '(n phr.) nhiệt độ tăng', '(n phr.) vườn quốc gia', '(n phr.) giáo dục cộng đồng', '(n phr.) môi trường ven biển'],
        28: ['(n phr.) tương tác trực tiếp', '(adj phr.) thông tin đã xác minh', '(n phr.) nội dung có hại', '(n phr.) lệnh cấm tuyệt đối', '(v phr.) nêu quan điểm'],
        29: ['(v phr.) tăng đều đặn', '(v phr.) tăng mạnh', '(phr.) trước khi phục hồi', '(adj phr.) ít phổ biến nhất', '(adj phr.) tăng trưởng liên tục'],
        30: ['(adj phr.) thông tin đã xác minh', '(v phr.) đăng lại một bài viết', '(n phr.) hình ảnh trực tuyến', '(n phr.) hiểu biết truyền thông', '(n) những hiểu lầm'],
        31: ['(v phr.) theo đúng thứ tự', '(n phr.) giới hạn thời gian nghiêm ngặt', '(v phr.) làm câu dễ trước', '(n) phần ôn soát', '(adj.) chưa biết'],
        32: ['(n phr.) dạng điền biểu mẫu', '(n) bài độc thoại', '(n) cuộc thảo luận', '(n phr.) ngôn ngữ báo hiệu ý', '(n phr.) 23 câu đúng'],
        33: ['(v phr.) tô sáng từ hữu ích', '(n) ghi chú', '(n) chính tả', '(v phr.) chia màn hình', '(n phr.) bài kiểm tra ngắn'],
        34: ['(n phr.) điều kiện có giới hạn thời gian', '(n phr.) chính tả và số liệu', '(n) bằng chứng', '(n) kết luận rõ ràng', '(v phr.) sửa các phần yếu'],
        35: ['(n phr.) nhật ký lỗi sai', '(n phr.) lỗi bỏ đuôi -s', '(n phr.) giới hạn số từ', '(n phr.) điểm bắt đầu cố định', '(n phr.) thứ tự chuyển đổi'],
        36: ['(n phr.) bài thi thử cuối khóa', '(n phr.) mục tiêu band', '(n phr.) mức độ đáp ứng đề', '(n) phát âm', '(n phr.) bước đệm lên B2']
    };

    function buildFoundationB1Stages(s, info, topicTag) {
        const briefs = {
            1: ['Despite having a hectic schedule at university, Minh always tries to set aside thirty minutes every morning to exercise.', 'Many office workers in big cities have to commute to work for over an hour, which often leaves them feeling exhausted.', 'Listening to acoustic music is my favorite way to unwind after studying and forget about deadlines.', 'Cooking at home takes more time than ordering food online, but it helps students stick to a budget.', 'People who maintain a work-life balance tend to be more productive and less stressed.'],
            2: ['The community club is located at 13 Maple Street, postcode M13 8AP.', 'Members can register at the reception desk with their full name and telephone number.', 'The evening photography class starts at half past six on Wednesday.', 'Please spell the trainer name carefully because it is written as Lee, not Leigh.', 'The monthly fee is thirty pounds and must be paid before the first session.'],
            3: ['My university timetable changes every semester, so I plan my week on Sunday evening.', 'I usually spend extra time in the library preparing for seminars and assignments.', 'My favourite subject is education because it helps me understand how people learn.', 'I enjoy studying with classmates because we can discuss difficult ideas.', 'At the end of the term, I revise the most important vocabulary regularly.'],
            4: ['The morning course begins at 9:15 and includes a short break after the first lecture.', 'The afternoon workshop finishes at 3:30, followed by a guided library tour.', 'Students must register by 14 May and bring a valid student card.', 'The computer laboratory is available from Monday to Friday.', 'The final timetable is posted outside the administration office.'],
            5: ['I thought the appointment was at three o’clock, but my teacher corrected me.', 'Actually, the lesson is on Thursday, not Tuesday.', 'Sorry, I mean the 13th, because the 30th is after the weekend.', 'I used to prefer evening classes, although now I attend in the morning.', 'The final reservation is for a room on the second floor.'],
            6: ['I work as a freelance designer and usually manage my time from home.', 'In the morning, I respond to emails and organise tasks for the coming week.', 'When I have a difficult project, I divide it into smaller parts.', 'Although overtime can be tiring, I enjoy completing creative assignments.', 'My favourite leisure activity is cycling because it helps me relax.'],
            7: ['The local library opens earlier on weekdays than it does at weekends.', 'Students can borrow up to five books for two weeks.', 'A modern reading area was added in 2019.', 'The original building is not open to the public on Mondays.', 'No evidence is given to support the claim that online books are more popular.'],
            8: ['The Riverside Hotel has 25 rooms and charges 80 pounds per night.', 'The reception is open from 7:00 until 11:00 and is opposite the lift.', 'A quieter room is available on the third floor, facing the garden.', 'The booking is under the name Marshall, with the postcode TN4 8BX.', 'Guests should report any delay by telephone before 6:30 p.m.'],
            9: ['My hometown is more crowded in the centre than it is near the river.', 'My house is in a convenient location close to the bus stop.', 'The neighbourhood feels cozy because we know many of our neighbours.', 'There are several peaceful parks, although traffic can be noisy at rush hour.', 'The suburbs are less expensive and offer more outdoor space.'],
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
            22: ['Regular sleep supports concentration and memory in young adults.', 'Students who follow a consistent routine often feel less tired.', 'Phones in bedrooms can interrupt sleep with notifications.', 'A quiet environment and limited screen time may improve rest.', 'Therefore, improving sleep habits can benefit both health and study.'],
            23: ['The speaker announced that the exhibition would open at 10:30.', 'The second section described the cost of a group ticket.', 'Later, the interviewee changed the meeting place to the new cafe.', 'The final question asked about transport from the railway station.', 'Students should keep 30 seconds to read the next set of choices.'],
            24: ['The mid-course test includes Listening Part 1 and 2.', 'Reading questions cover the first two passages.', 'Students must write one PEEL paragraph.', 'The speaking section checks personal and short topic responses.', 'A score of 70 percent or higher unlocks the third month.'],
            25: ['The course offers morning, evening and weekend options.', 'Most participants prefer classes taught by a local tutor.', 'Online support is available for all courses, but only one option is correct.', 'The registration form asks for availability and learning goals.', 'Students should choose answers that match the main meaning rather than isolated words.'],
            26: ['The lecture explains that natural habitats provide food and shelter for wildlife.', 'Urban development can divide habitats into smaller areas.', 'Wildlife corridors allow animals to move safely between habitats.', 'The first signpost introduces the problem and the next introduces a possible solution.', 'The lecturer concludes that local cooperation is essential.'],
            27: ['Coral reefs support a wide variety of marine species.', 'Pollution and rising sea temperatures threaten these ecosystems.', 'A national park can limit damaging activities and protect animals.', 'Community education encourages visitors to respect wildlife.', 'Reducing plastic waste can improve coastal habitats.'],
            28: ['Some researchers argue that social media reduces face-to-face interaction.', 'Others believe online platforms help people maintain friendships.', 'For teenagers, careful supervision can limit harmful content.', 'Clear rules may be more effective than an absolute ban.', 'The conclusion should balance both sides and state an opinion.'],
            29: ['Between 2018 and 2022, public bus use increased steadily.', 'The number of train passengers rose sharply in 2020 and then fell slightly.', 'Walking declined between 2018 and 2020 before recovering.', 'Cycling remained the least popular option in every year.', 'Overall, public transport was the only category showing continuous growth.'],
            30: ['Social media allows people to share news quickly and reach distant communities.', 'However, rumours can spread faster than verified information.', 'Users should check the source before reposting a story.', 'Young people may feel pressure to present a perfect online identity.', 'Digital skills and media literacy can reduce both risks and misunderstandings.'],
            31: ['In the first reading passage, answers usually follow the order of the text.', 'The second passage contains headings and paragraph details.', 'The third passage is more difficult and should be managed with strict time limits.', 'Easy question types should be completed before harder questions.', 'At least 20 minutes should remain for review and unknown answers.'],
            32: ['The first listening section includes names, numbers and addresses.', 'Part 2 is usually a monologue giving information about places or events.', 'Part 3 contains a discussion between several speakers.', 'Part 4 is a short lecture with signposting language.', 'The target is 23 correct answers out of 40.'],
            33: ['The computer test interface allows students to highlight useful words.', 'Notes can be written while listening or reading, if the platform permits.', 'Candidates should copy the exact spelling for names and numbers.', 'Students must learn to divide the screen and scroll carefully.', 'A mini-test should be completed before the full mock exam.'],
            34: ['The mini-boss includes Listening, Reading and Writing under timed conditions.', 'Listening answers should be checked for spelling and number accuracy.', 'Reading answers require evidence from the passage.', 'Writing should follow a clear introduction, body and conclusion.', 'Feedback must be used to revise weak sections before the final mock.'],
            35: ['A personal error log separates vocabulary, grammar and listening mistakes.', 'Repeated -s omissions should be corrected through short drills.', 'Students should check word limits before transferring Reading answers.', 'For a map, locations are described from a fixed starting point.', 'For a process, arrows show the order of transformation.'],
            36: ['The final mock exam assesses all four IELTS skills.', 'Listening and Reading results should be checked against the band target.', 'The writing task is scored for task response, cohesion, vocabulary and grammar.', 'Speaking is evaluated for fluency, vocabulary, grammar and pronunciation.', 'A completed Tier 1 is the gateway to the B2 Intensive course.']
        };
        const loot = {
            1:['hectic schedule','commute to work','unwind','stick to a budget','maintain a work-life balance'],
            2:['full name','telephone number','photography class','monthly fee','registration desk'],
            3:['semester timetable','plan my week','prepare for seminars','discuss difficult ideas','revise vocabulary'],
            4:['short break','afternoon workshop','valid student card','computer laboratory','administration office'],
            5:['at three o’clock','actually','sorry, I mean','used to prefer','final reservation'],
            6:['manage my time','respond to emails','divide it into smaller parts','complete creative assignments','relax'],
            7:['borrow books','reading area','valid card','original building','online books'],
            8:['per night','reception desk','garden-facing room','under the name','report any delay'],
            9:['hometown','convenient location','cozy neighbourhood','rush hour','outdoor space'],
            10:['bicycle-sharing scheme','reduce traffic congestion','cycle paths','mobile application','rural areas'],
            11:['hotel address','appointment','course fee','final answer','spell'],
            12:['mock listening','form completion','reading passage','speaking task','Mastery badge'],
            13:['entering a mill','gradual rise','busiest month','main stages','checked before delivery'],
            14:['advance booking','vegetarian meals','first answer','evening closing time','guided tour'],
            15:['memorable trip','unexpected storm','local seafood','feeling relaxed','travel again'],
            16:['community gardens','shared tools','limited water','managed by residents','community involvement'],
            17:['opposite the entrance','turn right','adjacent to','at the far end','between the desk and the lift'],
            18:['transport hub','pedestrian bridge','public space','historic centre','bicycle parking'],
            19:['outdoor classes','practical activities','written examinations','group projects','theoretical work'],
            20:['flexible working','working from home','face-to-face communication','hybrid arrangement','work remotely'],
            21:['communicate instantly','support navigation','screen use','fixed telephones','responsible use'],
            22:['support concentration','consistent routine','notifications','screen time','sleep habits'],
            23:['exhibition','group ticket','meeting place','railway station','30 seconds'],
            24:['mid-course test','Listening Part 1','first two passages','PEEL paragraph','70 percent'],
            25:['morning option','local tutor','online support','learning goals','matching meaning'],
            26:['natural habitats','urban development','wildlife corridors','signposting language','local cooperation'],
            27:['coral reefs','rising temperatures','national park','community education','coastal habitats'],
            28:['face-to-face interaction','verified information','harmful content','absolute ban','state an opinion'],
            29:['increased steadily','rose sharply','before recovering','least popular','continuous growth'],
            30:['verified information','reposting a story','online identity','media literacy','misunderstandings'],
            31:['follow the order','strict time limits','complete easy questions','review','unknown answers'],
            32:['form-completion','monologue','discussion','signposting language','23 correct answers'],
            33:['highlight useful words','notes','spelling','divide the screen','mini-test'],
            34:['timed conditions','spelling and numbers','evidence','clear conclusion','revise weak sections'],
            35:['error log','-s omission','word limits','fixed starting point','order of transformation'],
            36:['final mock exam','band target','task response','pronunciation','gateway to B2']
        };
        const crafting = s.crafting || {};
        const combat = s.combat || {};
        const craftingDirective = (String(s.detail || '').match(/Crafting:\s*([^.]*)/i) || [])[1] || '';
        const combatDirective = combat.instructions_vi || (String(s.detail || '').match(/Combat:\s*([^.]*)/i) || [])[1] || `Complete one short task about ${topicTag}.`;
        const outputContext = `${s.focus || ''} ${combatDirective}`;
        const combatSkill = combat.skill || (
            /speaking|nói|trả lời|đóng vai|role-play/i.test(outputContext) ? 'speaking'
                : /writing|write|viết|essay|paragraph|sentence|câu đơn/i.test(outputContext) ? 'writing'
                    : /listening|nghe|dictation|điền/i.test(outputContext) ? 'listening'
                        : /reading|đọc|matching|tfng|evidence/i.test(outputContext) ? 'reading'
                            : info.skill
        );
        const speakingTask = info.tags.find(tag => tag.startsWith('speaking_'));
        const combatTask = combat.task || (
            info.tags.includes('task1') ? 'task1'
                : combatSkill === 'speaking' ? (speakingTask || 'guided_speaking')
                    : combatSkill === 'reading' || combatSkill === 'listening' ? (info.tags[0] || 'guided_practice')
                        : 'guided_writing'
        );
        const lootNotes = FOUNDATION_B1_LOOT_NOTES[s.b] || [];
        const craftingSteps = Array.isArray(crafting.steps) ? crafting.steps : [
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
            : [
                { id: 1, text: 'The first statement agrees with a fact mentioned in the passage.', answer: 'TRUE' },
                { id: 2, text: 'The second statement introduces information that contradicts the first statement.', answer: 'FALSE' },
                { id: 3, text: 'The passage provides no evidence to decide one specific detail.', answer: 'NOT GIVEN' }
            ];
        return {
            BRIEFING: {
                skill: 'reading', question_type: 'tfng',
                instructions_vi: `Đọc ${passageArray.length} câu tiếng Anh về chủ đề ${topicTag}. Xác định ý chính, lưu 5 cụm Loot và trả lời 3 câu True / False / Not Given.`,
                passage: passageArray, questions,
                loot_candidates: loot[s.b].map((text, i) => ({ text, hint: lootNotes[i] || '(phr.) cụm từ cần ôn' }))
            },
            CRAFTING: {
                steps: craftingSteps,
                paraphrase_pairs: Array.isArray(crafting.paraphrase_pairs) ? crafting.paraphrase_pairs : [],
                tone_note: crafting.tone_note || `Văn phong phù hợp chủ đề ${topicTag}; tập trung vào mục tiêu đầu ra của buổi.`
            },
            COMBAT: {
                skill: combatSkill,
                task: combatTask,
                instructions_vi: combat.instructions_vi || `${combatDirective}. ${['reading', 'listening'].includes(combatSkill) ? 'Ghi đáp án và bằng chứng/nghe được.' : 'Dùng ít nhất 3 cụm Loot đã lưu trong phần trả lời.'}`,
                prompt: combat.prompt || `${combatDirective}. Context: ${topicTag}.`,
                min_words: combat.min_words ?? (['reading', 'listening'].includes(combatSkill) ? 0 : 60),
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
                    const info = inferSessionMeta(s);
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
                                min_accuracy: courseKey === 'foundation' ? 0 : minAcc,
                                ...(courseKey === 'foundation' && s.b !== 36 ? { allow_attempted: true } : {})
                            }
                            : { type: 'none' },
                        syllabus: {
                            course_key: courseKey,
                            chapter_label: `Tháng ${m.month} · Tuần ${s.w}`,
                            level_label: `Buổi ${s.b} (${s.mode})`,
                            session_label: `Buổi ${s.b} · Tuần ${s.w} (${s.mode})`,
                            lesson_content: [fluencyWarmup, s.detail, ...(s.speaking_part3_questions || [])].filter(Boolean).join(' '),
                            learning_outcome: s.learning_outcome || `${s.focus} — Đạt ≥ ${Math.round(minAcc * 100)}% bài Test Bank / Quest`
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
