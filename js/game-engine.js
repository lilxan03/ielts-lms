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
        { id: 'tier_1_camp', order: 1, name: 'The Camp', band_range: [4.5, 5.5], contexts: ['personal', 'daily_life'], unlock_rules: { type: 'none' } },
        { id: 'tier_2_frontier', order: 2, name: 'The Frontier', band_range: [5.5, 6.5], contexts: ['social'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_1_camp', min_accuracy: 0.7 } },
        { id: 'tier_3_citadel', order: 3, name: 'The Citadel', band_range: [6.5, 7.5], contexts: ['academic', 'macro'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_2_frontier', min_accuracy: 0.7 } },
        { id: 'tier_4_endgame', order: 4, name: 'Endgame', band_range: [7.5, null], contexts: ['abstract', 'nuanced'], unlock_rules: { type: 'boss_fight_passed', tier_id: 'tier_3_citadel', min_accuracy: 0.7 } }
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

    return Object.freeze({
        STAGES, SUBMISSION_STATUSES, LOOT_MIN, LOOT_MAX, COMBAT_MIN_LOOT_USED,
        TIERS, LEVEL_XP, levelFromXp, applySkillResult, validateQuest, findLootUsed
    });
});
