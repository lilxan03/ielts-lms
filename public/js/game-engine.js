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
        const minLoot = Math.min((combat && combat.min_loot_used) || COMBAT_MIN_LOOT_USED, (lootItems || []).length);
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
        const isBoss = !isErrorClinic && ((session.b % 12 === 0) || /mini-boss|final boss|kiểm tra|mock exam|progress test|đánh giá đầu ra/i.test(`${session.focus || ''} ${session.topic || ''}`));
        return { skill, tags, isBoss };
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
                    const minAcc = info.isBoss ? 0.7 : 0.6;
                    let stages = {
                        BRIEFING: {
                            skill: info.skill === 'writing' || info.skill === 'speaking' ? 'reading' : info.skill,
                            question_type: info.tags[0],
                            instructions_vi: `Buổi ${s.b}: ${s.detail}`,
                            passage: `Chủ đề buổi học: ${s.topic}. ${s.detail}`,
                            questions: [
                                { id: 1, text: `Mục tiêu chính của buổi học là: ${s.topic}`, answer: 'TRUE' },
                                { id: 2, text: `Buổi học này thuộc hình thức ${s.mode}.`, answer: 'TRUE' }
                            ],
                            loot_candidates: [
                                { text: s.topic, hint: 'Chủ đề trọng tâm' },
                                { text: s.focus, hint: 'Kỹ năng chính' },
                                { text: info.tags[0], hint: 'Dạng bài IELTS' },
                                { text: `${meta.cefr} target`, hint: 'Mục tiêu band' },
                                { text: `Buổi ${s.b}`, hint: 'Tiến độ giáo trình' }
                            ]
                        },
                        CRAFTING: {
                            steps: [
                                { title: s.topic, body: s.detail },
                                { title: 'Thực hành trên Test Bank', body: `Mở đề ${info.skill.toUpperCase()} (${info.tags.join(', ')}) từ Ngân hàng đề để luyện trực tiếp.` }
                            ],
                            paraphrase_pairs: [],
                            tone_note: s.focus
                        },
                        COMBAT: {
                            skill: 'writing',
                            task: info.tags.includes('task1') ? 'task1' : 'task2_opinion',
                            instructions_vi: `Tổng kết Buổi ${s.b}: viết đoạn ngắn (≥ 60 từ) hoặc hoàn thành bài tập Test Bank liên kết.`,
                            prompt: `Tóm tắt kiến thức & viết ví dụ ứng dụng cho chủ đề: ${s.topic} (${s.detail})`,
                            min_words: 60,
                            min_loot_used: 3
                        }
                    };

                    if (courseKey === 'foundation' && m.month === 1 && s.b === 1) {
                        stages = {
                            BRIEFING: {
                                skill: 'reading',
                                question_type: 'tfng',
                                instructions_vi: 'Đọc 5 câu dài dưới đây về chủ đề Daily Life. Xác định ý chính của từng câu, sau đó bấm Loot để lưu 5 cụm từ vựng quan trọng và trả lời 3 câu hỏi kiểm tra hiểu nghĩa.',
                                passage: [
                                    { label: '1', text: 'Despite having a hectic schedule at university, Minh always tries to set aside thirty minutes every morning to exercise.' },
                                    { label: '2', text: 'Many office workers in big cities have to commute to work for over an hour, which often leaves them feeling exhausted.' },
                                    { label: '3', text: 'After a long day of studying, listening to acoustic music is my favorite way to unwind and forget about deadlines.' },
                                    { label: '4', text: 'Although cooking at home takes more time than ordering food online, it is much healthier and helps students stick to a budget.' },
                                    { label: '5', text: 'People who maintain a work-life balance tend to be more productive and less stressed than those who work nonstop.' }
                                ],
                                questions: [
                                    { id: 1, text: 'Minh skips morning exercise whenever his university schedule gets busy.', answer: 'FALSE' },
                                    { id: 2, text: 'Travelling to work takes a long time for many urban workers.', answer: 'TRUE' },
                                    { id: 3, text: 'Ordering food online is always more expensive than eating at a restaurant.', answer: 'NOT GIVEN' }
                                ],
                                loot_candidates: [
                                    { text: 'hectic schedule', hint: 'lịch trình bận rộn' },
                                    { text: 'commute to work', hint: 'đi làm bằng phương tiện di chuyển' },
                                    { text: 'unwind', hint: 'thư giãn, xả hơi' },
                                    { text: 'stick to a budget', hint: 'chi tiêu đúng ngân sách' },
                                    { text: 'maintain a work-life balance', hint: 'duy trì cân bằng công việc – cuộc sống' }
                                ]
                            },
                            CRAFTING: {
                                steps: [
                                    { title: 'Cắt câu thành cụm', body: 'Tìm Subject, Main Verb và Object trong mỗi câu. Ví dụ: Minh / always tries to set aside / thirty minutes.' },
                                    { title: 'Đối chiếu TFNG', body: 'TRUE nếu bài đọc cùng ý, FALSE nếu ngược ý, NOT GIVEN nếu bài đọc không cung cấp căn cứ.' },
                                    { title: 'Ghép câu', body: 'Nối hai ý bằng because, although hoặc which. Giữ lại cụm collocation đã Loot.' }
                                ],
                                paraphrase_pairs: [
                                    { original: 'hectic schedule', paraphrase: 'very busy timetable' },
                                    { original: 'commute to work', paraphrase: 'travel to work' },
                                    { original: 'work-life balance', paraphrase: 'balance between work and personal life' }
                                ],
                                tone_note: 'Ngữ cảnh Daily Life; ưu tiên nghĩa chính xác thay vì dịch từng từ.'
                            },
                            COMBAT: {
                                skill: 'speaking',
                                task: 'speaking_part1',
                                instructions_vi: 'Viết 5 câu ghép về thói quen hằng ngày, sau đó đọc to câu trả lời Speaking Part 1 của bạn.',
                                prompt: 'Describe your daily routine using at least 3 Loot phrases: hectic schedule, commute to work, unwind, stick to a budget or maintain a work-life balance.',
                                min_words: 60,
                                min_loot_used: 3
                            }
                        };
                    }

                    quests.push({
                        id: qid,
                        tier_id: tierId,
                        order: s.b,
                        title: s.topic,
                        topic_tag: s.topic,
                        question_type_tags: info.tags,
                        is_side_quest: false,
                        is_boss_fight: info.isBoss,
                        unlock_condition: prevQuestId
                            ? { type: 'previous_quest', quest_id: prevQuestId, min_accuracy: minAcc }
                            : { type: 'none' },
                        syllabus: {
                            course_key: courseKey,
                            chapter_label: `Tháng ${m.month} · Tuần ${s.w}`,
                            level_label: `Buổi ${s.b} (${s.mode})`,
                            session_label: `Buổi ${s.b} · Tuần ${s.w} (${s.mode})`,
                            lesson_content: s.detail,
                            learning_outcome: `${s.focus} — Đạt ≥ ${Math.round(minAcc * 100)}% bài Test Bank / Quest`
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
