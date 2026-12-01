const assert = require('node:assert/strict');
const test = require('node:test');
const G = require('../js/game-engine.js');
const { quests, tiers } = require('../scripts/game-seed-data.js');

test('defines 4 tiers with chained unlock rules', () => {
    assert.equal(G.TIERS.length, 4);
    assert.equal(G.TIERS[0].unlock_rules.type, 'none');
    assert.equal(G.TIERS[1].unlock_rules.tier_id, G.TIERS[0].id);
    assert.equal(tiers.length, 4);
});

test('seed: 2 quests + 1 boss fight, all valid, in Tier 1', () => {
    assert.equal(quests.length, 3);
    assert.equal(quests.filter(q => q.is_boss_fight).length, 1);
    quests.forEach(q => {
        assert.deepEqual(G.validateQuest(q), [], q.id);
        assert.equal(q.tier_id, 'tier_1_camp');
    });
});

test('validateQuest flags missing stages, bad loot counts and conflicting flags', () => {
    const bad = { ...quests[0], is_side_quest: true, is_boss_fight: true, stages: { BRIEFING: { questions: [{}], loot_candidates: [{}] } } };
    const errors = G.validateQuest(bad);
    assert.ok(errors.some(e => e.includes('CRAFTING')));
    assert.ok(errors.some(e => e.includes('loot_candidates')));
    assert.ok(errors.some(e => e.includes('both')));
});

test('levelFromXp maps XP to Lv.1-5', () => {
    assert.equal(G.levelFromXp(0), 1);
    assert.equal(G.levelFromXp(99), 1);
    assert.equal(G.levelFromXp(100), 2);
    assert.equal(G.levelFromXp(500), 4);
    assert.equal(G.levelFromXp(5000), 5);
});

test('applySkillResult accumulates xp and accuracy', () => {
    const a = G.applySkillResult(null, { question_type: 'tfng', skill: 'reading', correct: 4, total: 5 });
    assert.equal(a.xp, 40);
    assert.equal(a.accuracy, 0.8);
    const b = G.applySkillResult(a, { question_type: 'tfng', skill: 'reading', correct: 5, total: 5, xp: 80 });
    assert.equal(b.level, 2);
    assert.equal(b.attempts, 2);
    assert.equal(b.accuracy, 0.9);
});

test('findLootUsed detects looted phrases case-insensitively', () => {
    const used = G.findLootUsed('A Fixed  time helps us feel less stressed.', ['a fixed time', 'feel less stressed', 'increase anxiety']);
    assert.deepEqual(used, ['a fixed time', 'feel less stressed']);
});

// ---------- Phase 2: unlock engine ----------
const Q1 = 'camp_q1_daily_routine_tfng';
const Q2 = 'camp_q2_home_life_headings';
const BOSS = 'camp_boss_daily_life';
const done = (accuracy = 1) => ({ status: 'completed', best_accuracy: accuracy });
const states = (road, tierId) => Object.fromEntries(road.find(r => r.tier.id === tierId).quests.map(x => [x.quest.id, x.state]));

test('new player: only the first Quest of Tier 1 is unlocked; other tiers locked', () => {
    const road = G.computeRoadmap(tiers, quests, {});
    assert.deepEqual(states(road, 'tier_1_camp'), { [Q1]: 'unlocked', [Q2]: 'locked', [BOSS]: 'locked' });
    assert.deepEqual(road.map(r => r.tier.id + ':' + r.state), ['tier_1_camp:unlocked', 'tier_2_frontier:locked', 'tier_3_citadel:locked', 'tier_4_endgame:locked']);
});

test('previous_quest condition needs min accuracy', () => {
    let road = G.computeRoadmap(tiers, quests, { [Q1]: done(0.4) });
    assert.equal(states(road, 'tier_1_camp')[Q2], 'locked');
    assert.match(road[0].quests[1].reason_vi, /Morning Routines/);
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(0.8) });
    assert.equal(states(road, 'tier_1_camp')[Q1], 'completed');
    assert.equal(states(road, 'tier_1_camp')[Q2], 'unlocked');
    assert.equal(states(road, 'tier_1_camp')[BOSS], 'locked');
});

test('Boss Fight unlocks after all required quests; passing it unlocks Tier 2', () => {
    let road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done() });
    assert.equal(states(road, 'tier_1_camp')[BOSS], 'unlocked');
    assert.equal(road[1].state, 'locked');
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done(), [BOSS]: done(0.5) });
    assert.equal(road[1].state, 'locked', 'boss below 70% does not open Tier 2');
    assert.match(road[1].reason_vi, /Boss Fight/);
    road = G.computeRoadmap(tiers, quests, { [Q1]: done(), [Q2]: done(), [BOSS]: done(0.8) });
    assert.equal(road[0].state, 'completed');
    assert.equal(road[1].state, 'unlocked');
    assert.equal(road[2].state, 'locked');
});

test('canStartQuest respects locks; in_progress does not count as completed', () => {
    assert.equal(G.canStartQuest(Q1, tiers, quests, {}), true);
    assert.equal(G.canStartQuest(Q2, tiers, quests, { [Q1]: { status: 'in_progress', best_accuracy: 1 } }), false);
    assert.equal(G.canStartQuest('nope', tiers, quests, {}), false);
});

test('side quests are optional and do not block tier completion', () => {
    const side = { ...quests[0], id: 'side1', order: 9, is_side_quest: true, unlock_condition: { type: 'none' } };
    const all = [...quests, side];
    const road = G.computeRoadmap(tiers, all, { [Q1]: done(), [Q2]: done(), [BOSS]: done() });
    assert.equal(road[0].state, 'completed');
    assert.equal(states(road, 'tier_1_camp').side1, 'unlocked');
});

// ---------- Phase 3: runner helpers ----------
const boss1 = quests[2];
const q1 = quests[0];

test('scoreBriefing is case/space insensitive', () => {
    const r = G.scoreBriefing(q1.stages.BRIEFING.questions, { 1: 'true', 2: ' FALSE ', 3: 'TRUE', 4: 'TRUE', 5: '' });
    assert.deepEqual(r, { correct: 3, total: 5, accuracy: 0.6 });
});

test('levelProgress gives pct toward next level and caps at Lv.5', () => {
    assert.deepEqual(G.levelProgress(0), { level: 1, pct: 0, current: 0, next: 100 });
    assert.equal(G.levelProgress(175).pct, 50);
    assert.equal(G.levelProgress(175).level, 2);
    assert.deepEqual(G.levelProgress(2000), { level: 5, pct: 100, current: 2000, next: null });
});

test('lootRequired is min(5, candidates)', () => {
    assert.equal(G.lootRequired(7), 5);
    assert.equal(G.lootRequired(5), 5);
    assert.equal(G.lootRequired(3), 3);
});

test('checkCombat enforces word count and >=3 Loot used', () => {
    const loot = q1.stages.BRIEFING.loot_candidates.map(l => l.text);
    const combat = { min_words: 5, min_loot_used: 3 };
    let r = G.checkCombat('a fixed time and increase anxiety', loot, combat);
    assert.equal(r.ok, false);
    assert.equal(r.lootUsed.length, 2);
    assert.match(r.problems_vi[0], /Loot/);
    r = G.checkCombat('a fixed time, feel less stressed and increase anxiety', loot, combat);
    assert.equal(r.ok, true);
    assert.equal(G.checkCombat('too short', loot, { min_words: 50, min_loot_used: 0 }).ok, false);
    assert.equal(G.checkCombat('short response', [], { min_words: 0, min_loot_used: 0 }).ok, true);
});

test('nextQuestProgress: stages advance, best accuracy kept, boss waits for approval', () => {
    let p = G.nextQuestProgress(null, { type: 'briefing', accuracy: 0.8, loot: ['x'] });
    assert.equal(p.stage_reached, 'CRAFTING');
    assert.equal(p.status, 'in_progress');
    p = G.nextQuestProgress(p, { type: 'briefing', accuracy: 0.4, loot: ['x', 'y'] });
    assert.equal(p.best_accuracy, 0.8);
    p = G.nextQuestProgress(p, { type: 'crafting' });
    assert.equal(p.stage_reached, 'COMBAT');
    assert.equal(G.nextQuestProgress(p, { type: 'combat', isBoss: false }).status, 'completed');
    const b = G.nextQuestProgress(p, { type: 'combat', isBoss: true });
    assert.equal(b.status, 'in_progress');
    assert.equal(b.combat_submitted, true);
    assert.equal(boss1.is_boss_fight, true);
});

test('a submitted Writing output stays in progress until a teacher approves it', () => {
    let p = G.nextQuestProgress(null, { type: 'briefing', accuracy: 0.8, loot: [] });
    p = G.nextQuestProgress(G.nextQuestProgress(p, { type: 'crafting' }), { type: 'combat', isBoss: false, requiresApproval: true });
    const road = G.computeRoadmap(tiers, quests, { [q1.id]: p });
    assert.equal(p.status, 'in_progress');
    assert.equal(road[0].quests[1].state, 'locked');
});

test('Writing and Speaking outputs require product evidence; only designated reviews require teacher approval', () => {
    assert.equal(G.questRequiresHumanAssessment(q1), true);
    assert.equal(G.questRequiresHumanAssessment({ is_boss_fight: false, stages: { COMBAT: { skill: 'speaking' } } }), true);
    assert.equal(G.questRequiresHumanAssessment({ is_boss_fight: false, stages: { COMBAT: { skill: 'reading' } } }), false);
    const formativeWriting = { is_boss_fight: false, stages: { COMBAT: { skill: 'writing' } }, syllabus: { lesson_plan: { requires_teacher_review: false } } };
    assert.equal(G.questRequiresOutputEvidence(formativeWriting), true);
    assert.equal(G.questRequiresHumanAssessment(formativeWriting), false);
    const submitted = G.nextQuestProgress(null, { type: 'combat', isBoss: false, requiresApproval: false });
    assert.equal(submitted.status, 'completed');
    assert.equal(submitted.combat_submitted, true);
    const waiting = G.nextQuestProgress(null, { type: 'combat', isBoss: false, requiresApproval: true });
    assert.equal(waiting.status, 'in_progress');
});

// ---------- Phase 4: Game Master & Revive helpers ----------
test('applyTeacherDecision handles approve and revive transitions', () => {
    const sub = { uid: 'u1', quest_id: BOSS, stage: 'COMBAT', attempt_number: 1, status: 'submitted', text: 'essay', loot_used: ['a'], band: null, teacher_feedback: null };
    const revived = G.applyTeacherDecision(sub, { action: 'revive', teacher_feedback: 'Thiếu ví dụ cụ thể' }, 1000);
    assert.equal(revived.status, 'revive_requested');
    assert.equal(revived.band, null);
    assert.equal(revived.teacher_feedback, 'Thiếu ví dụ cụ thể');

    const approved = G.applyTeacherDecision(revived, { action: 'approve', band: 6.5, teacher_feedback: 'Tốt!' }, 2000);
    assert.equal(approved.status, 'completed');
    assert.equal(approved.band, 6.5);
    assert.equal(approved.teacher_feedback, 'Tốt!');
});

test('Writing/Speaking approvals require all four valid rubric scores and store the computed band', () => {
    const writing = { uid: 'u1', quest_id: 'writing-1', status: 'submitted' };
    assert.throws(() => G.applyTeacherDecision(writing, { action: 'approve', skill: 'writing', rubric: {} }), /đủ 4 tiêu chí/i);
    const approved = G.applyTeacherDecision(writing, {
        action: 'approve',
        skill: 'writing',
        rubric: { task_response: '6.5', coherence_cohesion: '6', lexical_resource: '7', grammatical_range_accuracy: '6' }
    }, 1234);
    assert.equal(approved.status, 'completed');
    assert.equal(approved.teacher_approved, true);
    assert.equal(approved.band, 6.5);
    assert.equal(G.rubricAverage('speaking', { fluency_coherence: 7, lexical_resource: 7, grammatical_range_accuracy: 6.5, pronunciation: 6.5 }), 7);
    assert.equal(G.rubricAverage('speaking', { fluency_coherence: 7, lexical_resource: 7, grammatical_range_accuracy: 10, pronunciation: 6.5 }), null);
});

test('buildReviveResubmission increments attempt_number and preserves immutable fields', () => {
    const oldSub = { uid: 'u1', quest_id: BOSS, stage: 'COMBAT', attempt_number: 1, status: 'revive_requested', text: 'old', loot_used: [], band: null, teacher_feedback: 'Add loot' };
    const next = G.buildReviveResubmission(oldSub, 'Public libraries have free internet and quiet study rooms despite long travel distances.', ['free internet', 'quiet study rooms', 'long travel distances'], 3000);
    assert.equal(next.attempt_number, 2);
    assert.equal(next.status, 'submitted');
    assert.equal(next.band, null);
    assert.equal(next.teacher_feedback, 'Add loot');
    assert.equal(next.loot_used.length, 3);
    assert.throws(() => G.buildReviveResubmission({ ...oldSub, status: 'submitted' }, 'x', []));
});

test('computePlayerAnalytics calculates Boss Fight pass rate and student bottlenecks', () => {
    const students = [{ uid: 'u1', name: 'An' }, { uid: 'u2', name: 'Bình' }];
    const skillsByUid = {
        u1: { tfng: { level: 3, accuracy: 0.9, xp: 300 }, matching_headings: { level: 1, accuracy: 0.4, xp: 40 } },
        u2: { tfng: { level: 2, accuracy: 0.7, xp: 120 } }
    };
    const progressByUid = {
        u1: { [Q1]: { status: 'completed' }, [Q2]: { status: 'completed' } },
        u2: { [Q1]: { status: 'completed' } }
    };
    const subs = [
        { uid: 'u1', quest_id: BOSS, status: 'completed' },
        { uid: 'u2', quest_id: BOSS, status: 'revive_requested' }
    ];
    const stats = G.computePlayerAnalytics(students, quests, skillsByUid, progressByUid, subs);
    assert.equal(stats.bossAttempts, 2);
    assert.equal(stats.bossPassed, 1);
    assert.equal(stats.bossPassRate, 50);
    assert.equal(stats.reviveActive, 1);
    assert.equal(stats.students[0].bottleneck.question_type, 'matching_headings');
    assert.equal(stats.students[0].completedQuests, 2);
});

test('matchBankTestsForQuest matches real TEST_BANK parts by question type and evaluates SUBMISSIONS accuracy', () => {
    const bank = [
        {
            id: 'cam16_t2',
            title: 'Cam 16 Test 2 Reading',
            module: 'reading',
            parts: [
                { title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }, { id: 2, type: 'tfng', answer: 'FALSE' }] },
                { title: 'Passage 2', questions: [{ id: 3, type: 'matching_headings', answer: 'ii' }] }
            ]
        },
        { id: 't_list_1', title: 'Listening Test 1', module: 'listening', parts: [{ title: 'Part 1', questions: [{ id: 1, type: 'fill_blanks', answer: 'cat' }] }] }
    ];
    const suggested = G.matchBankTestsForQuest(q1, bank, 2);
    assert.equal(suggested.length, 1);
    assert.equal(suggested[0].id, 'cam16_t2');
    assert.equal(suggested[0].part_index, 0);
    assert.deepEqual(suggested[0].matched_types, ['tfng']);

    // Strong Reading practice records bank evidence, but does not certify the Quest's Writing output.
    const subs = [{ testId: 'cam16_t2', answers: { 1: 'TRUE', 2: 'FALSE', 3: 'i' }, score: '2/3' }];
    const ev = G.evaluateBankProgressForQuest(q1, bank, subs);
    assert.equal(ev.best_accuracy, 1);
    assert.equal(ev.passed, true);

    const merged = G.mergeBankSubmissionsIntoProgress(quests, bank, subs, {});
    assert.equal(merged[q1.id].status, 'in_progress');
    assert.equal(merged[q1.id].bank_passed, true);
    const road = G.computeRoadmap(tiers, quests, merged);
    assert.equal(road[0].quests[1].state, 'locked');

    const formativeWriting = {
        ...q1,
        syllabus: { lesson_plan: { requires_teacher_review: false } }
    };
    const bankOnlyWriting = G.mergeBankSubmissionsIntoProgress([formativeWriting], bank, subs, {});
    assert.equal(bankOnlyWriting[formativeWriting.id].status, 'in_progress');
    const submittedWriting = G.mergeBankSubmissionsIntoProgress([formativeWriting], bank, subs, {
        [formativeWriting.id]: { status: 'completed', combat_submitted: true }
    });
    assert.equal(submittedWriting[formativeWriting.id].status, 'completed');

    const readingQuest = { ...q1, is_boss_fight: false, stages: { ...q1.stages, COMBAT: { ...q1.stages.COMBAT, skill: 'reading' } } };
    const readingProgress = G.mergeBankSubmissionsIntoProgress([readingQuest], bank, subs, {});
    assert.equal(readingProgress[readingQuest.id].status, 'completed');
});

test('matchBankTestsForQuest distributes equally relevant tests across roadmap quests', () => {
    const bank = Array.from({ length: 6 }, (_, index) => ({
        id: `reading-${index}`,
        title: `Reading Test ${index}`,
        module: 'reading',
        parts: [{ title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }] }]
    }));
    const usageCounts = new Map();
    const first = G.matchBankTestsForQuest(q1, bank, 2, usageCounts);
    first.forEach(match => usageCounts.set(match.id, (usageCounts.get(match.id) || 0) + 1));
    const second = G.matchBankTestsForQuest({ ...q1, id: 'next_quest' }, bank, 2, usageCounts);

    assert.equal(new Set([...first, ...second].map(match => match.id)).size, 4);
    assert.ok(second.every(match => !first.some(firstMatch => firstMatch.id === match.id)));
});

test('roadmap matches only the Cambridge volumes assigned to each course', () => {
    const bank = [7, 9, 10, 15, 16, 21, 22].map(volume => ({
        id: `cam${volume}_reading_test1`,
        title: `Cambridge IELTS ${volume} Reading Test 1`,
        module: 'reading',
        parts: [{ title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }] }]
    }));
    bank.push(
        { id: 'orig_vol7_reading_test1', title: 'VOL 7 Reading Test 1', module: 'reading', parts: [{ title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }] }] },
        { id: 'recent_actual_reading', title: 'Recent Actual Test Reading', module: 'reading', parts: [{ title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }] }] }
    );
    const courseQuest = courseKey => ({ ...q1, syllabus: { course_key: courseKey } });
    const idsFor = courseKey => G.matchBankTestsForQuest(courseQuest(courseKey), bank, 20).map(match => match.id);

    assert.deepEqual(idsFor('foundation'), ['cam7_reading_test1', 'cam9_reading_test1']);
    assert.deepEqual(idsFor('intensive'), ['cam10_reading_test1', 'cam15_reading_test1']);
    assert.deepEqual(idsFor('mastery'), ['cam16_reading_test1', 'cam21_reading_test1']);
});

test('course roadmap filters explicit links to its Cambridge range', () => {
    const bank = [
        { id: 'cam7_reading_test1', title: 'Cam 7 Reading Test 1', module: 'reading', parts: [] },
        { id: 'cam10_reading_test1', title: 'Cam 10 Reading Test 1', module: 'reading', parts: [] },
        { id: 'vol7_reading_test1', title: 'VOL 7 Reading Test 1', module: 'reading', parts: [] }
    ];
    const quest = {
        ...q1,
        syllabus: { course_key: 'foundation' },
        linked_tests: ['cam7_reading_test1', 'cam10_reading_test1', 'vol7_reading_test1']
    };

    assert.deepEqual(G.matchBankTestsForQuest(quest, bank).map(match => match.id), ['cam7_reading_test1']);
});

test('evaluateBankProgressForQuest includes matching tests beyond the first 20', () => {
    const bank = Array.from({ length: 25 }, (_, index) => ({
        id: `reading-${index}`,
        title: `Reading Test ${index}`,
        module: 'reading',
        parts: [{ title: 'Passage 1', questions: [{ id: 1, type: 'tfng', answer: 'TRUE' }] }]
    }));
    const evaluation = G.evaluateBankProgressForQuest(q1, bank, [
        { testId: 'reading-24', answers: { 1: 'TRUE' } }
    ]);

    assert.equal(evaluation.matched_sub_count, 1);
    assert.equal(evaluation.best_accuracy, 1);
    assert.equal(evaluation.passed, true);
});

test('buildCurriculumFromSyllabus converts landing-page SYLLABUS_DATA (foundation/intensive/mastery) into Tiers and 108 Quests', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    assert.equal(cur.tiers.length, 9);
    assert.equal(cur.quests.length, 108);
    assert.equal(cur.tiers[0].cefr, 'B1');
    assert.equal(cur.tiers[3].cefr, 'B2');
    assert.equal(cur.tiers[6].cefr, 'C1');
    const b7 = cur.quests.find(q => q.id === 'foundation_m1_b7');
    assert.ok(b7);
    assert.ok(b7.question_type_tags.includes('tfng'));
    const b12 = cur.quests.find(q => q.id === 'foundation_m1_b12');
    assert.equal(b12.is_boss_fight, true);
});

test('all 108 curriculum sessions expose measurable lesson plans, evidence, feedback and independent work', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const expectedBooks = {
        foundation: { primary: 'Complete IELTS Bands 4–5', supplementary: 'Cambridge IELTS 7–9 (đề thi tính giờ)', microSkillRatio: '60–70% bài nhỏ có đáp án cố định' },
        intensive: { primary: 'Complete IELTS Bands 5–6.5', supplementary: 'Cambridge IELTS 10–15 (đề thi tính giờ)', microSkillRatio: '20–30% micro-skill chọn lọc' },
        mastery: { primary: 'Mindset for IELTS Level 3', supplementary: 'Cambridge IELTS 16–20 (đề thi tính giờ)', microSkillRatio: 'Chỉ micro-skill giá trị cao: distractors, paraphrasing và grammar C1' }
    };
    cur.quests.forEach(quest => {
        const plan = quest.syllabus.lesson_plan;
        assert.ok(plan, quest.id);
        assert.equal(plan.duration_minutes, 90, quest.id);
        assert.equal(plan.phases.reduce((sum, phase) => sum + phase.minutes, 0), 90, quest.id);
        assert.ok(plan.success_criteria, quest.id);
        assert.ok(plan.evidence, quest.id);
        assert.ok(plan.feedback, quest.id);
        assert.ok(plan.homework, quest.id);
        assert.equal(typeof plan.requires_teacher_review, 'boolean', quest.id);
        assert.ok(quest.syllabus.learning_outcome, quest.id);
        assert.equal(quest.syllabus.source_type, 'textbook_primary_lms_supplement', quest.id);
        assert.match(quest.syllabus.source_label, /Sách là học liệu chính/i, quest.id);
        const books = expectedBooks[quest.syllabus.course_key];
        assert.equal(quest.syllabus.textbook_materials.primary, books.primary, quest.id);
        assert.equal(quest.syllabus.textbook_materials.supplementary, books.supplementary, quest.id);
        assert.ok(quest.syllabus.textbook_materials.guidance, quest.id);
        assert.equal(quest.syllabus.textbook_session.micro_skill_ratio, books.microSkillRatio, quest.id);
        const unitCounts = { foundation: 10, intensive: 8, mastery: 8 };
        const expectedUnit = Math.floor(((quest.order - 1) / 36) * unitCounts[quest.syllabus.course_key]) + 1;
        assert.match(quest.syllabus.textbook_session.unit_label, new RegExp(`Unit 0?${expectedUnit} ·`), quest.id);
        assert.ok(['aligned', 'supplementary'].includes(quest.syllabus.textbook_session.alignment_status), quest.id);
        if (quest.syllabus.textbook_session.alignment_status === 'supplementary') {
            assert.ok(quest.syllabus.textbook_session.recommended_material, quest.id);
            assert.ok(quest.syllabus.textbook_session.alignment_note, quest.id);
        }
        assert.ok(quest.syllabus.textbook_session.pre, quest.id);
        assert.ok(quest.syllabus.textbook_session.in_class, quest.id);
        assert.ok(quest.syllabus.textbook_session.post, quest.id);
        assert.match(quest.syllabus.textbook_session.assignment, /Unit \d+|Exam Skills/, quest.id);
        assert.match(quest.syllabus.textbook_session.assignment, /tr\. \d+[–-]\d+/, quest.id);
        assert.match(quest.title, /Unit \d+/i, quest.id);
        assert.match(quest.syllabus.textbook_session.in_class, /Bài chính trong lớp/i, quest.id);
        assert.match(quest.stages.BRIEFING.instructions_vi, /Bài chính:/i, quest.id);
        assert.ok(quest.stages.BRIEFING.material_note, quest.id);
        assert.ok(quest.stages.CRAFTING.steps.some(step => /Nhiệm vụ chính/.test(step.title) && step.body === quest.syllabus.textbook_session.assignment), quest.id);
        assert.match(quest.syllabus.lesson_plan.success_criteria, /bài sách/i, quest.id);
        assert.equal(G.questRequiresHumanAssessment(quest), quest.is_boss_fight || (['writing', 'speaking'].includes(quest.stages.COMBAT.skill) && plan.requires_teacher_review), quest.id);
        if (!['writing', 'speaking'].includes(quest.stages.COMBAT.skill)) {
            assert.match(plan.success_criteria, /Test Bank là phần bổ trợ tùy chọn/i, quest.id);
        } else if (!plan.requires_teacher_review) {
            assert.match(plan.success_criteria, /tự\/đồng đánh giá/i, quest.id);
            assert.match(plan.success_criteria, /không tạo band IELTS/i, quest.id);
        }
    });
    assert.equal(syllabus.mastery.rlPct, 25);
    assert.equal(syllabus.mastery.wsPct, 75);
    const b2UnitTwo = cur.quests.find(quest => quest.id === 'intensive_m1_b8');
    assert.match(b2UnitTwo.syllabus.source_label, /Complete IELTS Bands 5–6\.5 · Unit 2: It's good for you!/);
    assert.match(b2UnitTwo.syllabus.textbook_session.assignment, /Unit 2 · It's good for you!/);
    assert.match(b2UnitTwo.syllabus.textbook_session.assignment, /Listening Section 2 “A welcome talk”/);
   const b1Listening = cur.quests.find(quest => quest.id === 'foundation_m1_b2');
   assert.match(b1Listening.syllabus.textbook_session.assignment, /Unit 1 · Great places to be.*Listening Section 1/);
    const b1Syntax = cur.quests.find(quest => quest.id === 'foundation_m1_b1');
    assert.equal(b1Syntax.syllabus.textbook_session.alignment_status, 'supplementary');
    assert.match(b1Syntax.syllabus.textbook_session.recommended_material, /Grammar for IELTS/);
   const c1First = cur.quests.find(quest => quest.id === 'mastery_m1_b1');
   assert.match(c1First.syllabus.textbook_session.assignment, /Mindset for IELTS Level 3 · Unit 1/);
   assert.match(c1First.syllabus.textbook_session.assignment, /Writing module:.*Exam Skills.*tr\. 14–18/);
});

test('skill evidence report keeps four skills separate and only reports teacher-reviewed Writing/Speaking rubrics', () => {
    const tests = [
        { id: 'r1', title: 'Cambridge Reading', module: 'reading' },
        { id: 'l1', title: 'Cambridge Listening', module: 'listening' },
        { id: 'w1', title: 'Writing Task 2', module: 'writing' },
        { id: 's1', title: 'Speaking Mock', module: 'speaking' }
    ];
    const bankSubs = [
        { id: 1, testId: 'r1', score: '15/20 (Band 6.5)', date: '2025-01-01' },
        { id: 2, testId: 'l1', score: '6.0', date: '2025-01-02' },
        { id: 3, testId: 'w1', score: 'Pending Grade', teacherFeedback: { q1: JSON.stringify({ tr: '6', cc: '6.5', lr: '6', gra: '5.5' }) } },
        { id: 4, testId: 's1', score: 'Graded ✓', teacherFeedback: { q1: JSON.stringify({ fluency_coherence: '6', lexical_resource: '6.5', grammar: '6', pronunciation: '5.5' }) } }
    ];
    const report = G.buildSkillEvidenceReport(tests, bankSubs, [], []);
    assert.deepEqual(report.map(item => item.skill), ['reading', 'listening', 'writing', 'speaking']);
    assert.equal(report[0].band, 6.5);
    assert.equal(report[0].kind, 'estimated_band');
    assert.equal(report[1].band, 6);
    assert.equal(report[2].kind, 'teacher_rubric');
    assert.equal(report[2].band, 6);
    assert.equal(report[3].kind, 'teacher_rubric');
    assert.equal(report[3].band, 6);
    assert.equal(G.buildSkillEvidenceReport([], [], [], [])[2].missing, true);
});

test('all 36 B1 sessions have real Briefing/Crafting/Combat stage content', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const b1 = cur.quests.filter(q => q.tier_id.startsWith('foundation_m'));
    assert.equal(b1.length, 36);
    b1.forEach(q => {
        assert.ok(Array.isArray(q.stages.BRIEFING.passage), q.id);
        assert.equal(q.stages.BRIEFING.passage.length, 5, q.id);
        assert.equal(q.stages.BRIEFING.loot_candidates.length, 5, q.id);
        assert.ok(q.stages.BRIEFING.loot_candidates.every(item => /^\([a-z]/i.test(item.hint)), q.id);
        assert.equal(q.stages.BRIEFING.questions.length, 3, q.id);
        assert.ok(q.stages.CRAFTING.steps.length >= 2, q.id);
        assert.ok(q.stages.BRIEFING.loot_candidates.every(item => /^\([a-z]/i.test(item.hint)), q.id);
        assert.ok(q.stages.BRIEFING.loot_candidates.every(item => !/academic vocabulary|key phrase|review phrase/i.test(item.hint)), q.id);
        assert.ok(q.stages.COMBAT.prompt, q.id);
        assert.ok(!String(q.stages.BRIEFING.passage[0].text).includes('Chủ đề buổi học'), q.id);
    });
});

test('B1 Session 1 uses real English Briefing content instead of system placeholders', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const b1 = cur.quests.find(q => q.id === 'foundation_m1_b1');
    const briefing = b1.stages.BRIEFING;

    assert.equal(b1.title, 'Complete IELTS 4–5 · Unit 01 · Great places to be · Reading');
    assert.equal(b1.topic_tag, 'Daily Life');
    assert.match(b1.syllabus.learning_outcome, /Hoàn thành Reading 1.*Table completion/);
    assert.match(b1.syllabus.lesson_content, /^Bài học chính từ sách: Complete IELTS Bands 4–5/);
    assert.match(b1.syllabus.lesson_content, /Mở rộng ngoài sách \(không thay thế bài sách\)/);
    assert.doesNotMatch(b1.syllabus.lesson_content, /đoạn quen thuộc của buổi trước/);
    assert.match(briefing.instructions_vi, /Complete IELTS Bands 4–5.*Unit 1.*Great places to be.*Reading/);
    assert.doesNotMatch(briefing.instructions_vi, /chủ đề Cấu trúc câu/);
    assert.equal(Array.isArray(briefing.passage), true);
    assert.equal(briefing.passage.length, 5);
    assert.match(briefing.passage[0].text, /hectic schedule/);
    assert.deepEqual(briefing.loot_candidates.map(x => x.text), [
        'hectic schedule', 'commute to work', 'unwind after studying', 'stick to a budget', 'maintain a work-life balance'
    ]);
    assert.deepEqual(briefing.questions.map(q => q.answer), ['FALSE', 'TRUE', 'NOT GIVEN']);
    assert.deepEqual(briefing.loot_candidates.map(item => item.hint), [
        '(n phr.) lịch trình bận rộn', '(v phr.) di chuyển đi làm', '(v phr.) thư giãn sau khi học',
        '(v phr.) chi tiêu đúng ngân sách', '(v phr.) giữ cân bằng công việc–cuộc sống'
    ]);
    assert.equal(b1.stages.CRAFTING.steps.length, 3);
    assert.equal(b1.stages.CRAFTING.steps[0].body, b1.syllabus.textbook_session.assignment);
    assert.deepEqual(b1.stages.CRAFTING.paraphrase_pairs.map(pair => [pair.original, pair.paraphrase]), [
        ['hectic schedule', 'busy schedule'],
        ['commute to work', 'travel to work'],
        ['big cities', 'urban areas'],
        ['skips morning exercise', 'tries to set aside 30 minutes to exercise']
    ]);
    assert.equal(b1.stages.COMBAT.skill, 'writing');
    assert.equal(b1.stages.COMBAT.task, 'sentence_building');
    assert.match(b1.stages.COMBAT.instructions_vi, /mô tả một ngày bận rộn/);
    assert.match(b1.stages.COMBAT.prompt, /Describe your typical busy day/);
    assert.doesNotMatch(b1.stages.COMBAT.prompt, /Cấu trúc câu & Syntax Chunking/);
    assert.equal(b1.stages.COMBAT.min_words, 60);
    assert.equal(b1.stages.COMBAT.min_loot_used, 3);
});

test('B1 Foundation Boss Fight unlocks next Month at 70% and grants Mastery badge at >=80%', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const m2 = cur.tiers.find(t => t.id === 'foundation_m2');
    assert.equal(m2.unlock_rules.min_accuracy, 0.7);

    const roadPass = G.computeRoadmap(cur.tiers, cur.quests, { foundation_m1_b12: { status: 'completed', best_accuracy: 0.7 } });
    assert.equal(roadPass.find(r => r.tier.id === 'foundation_m2').state, 'unlocked');
    assert.equal(roadPass[0].quests.find(q => q.quest.id === 'foundation_m1_b12').mastery, false);

    const roadMastery = G.computeRoadmap(cur.tiers, cur.quests, { foundation_m1_b12: { status: 'completed', best_accuracy: 0.85 } });
    assert.equal(roadMastery[0].quests.find(q => q.quest.id === 'foundation_m1_b12').mastery, true);
});

test('B1 keeps 70% thresholds for month bosses while opening later quests after completion', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const b1 = cur.quests.filter(q => q.tier_id.startsWith('foundation_m'));
    const b7 = b1.find(q => q.order === 7);
    assert.equal(b7.unlock_condition.min_accuracy, 0);
    assert.equal(b7.unlock_condition.allow_attempted, undefined);
    assert.match(b7.stages.BRIEFING.instructions_vi, /Complete IELTS Bands 4–5.*Unit/);

    const completedBelowThreshold = G.computeRoadmap(
        cur.tiers,
        cur.quests,
        { foundation_m1_b6: { status: 'completed', best_accuracy: 0.35 } }
    );
    assert.equal(
        completedBelowThreshold.find(row => row.tier.id === 'foundation_m1').quests.find(item => item.quest.id === b7.id).state,
        'unlocked'
    );

    const incomplete = G.computeRoadmap(
        cur.tiers,
        cur.quests,
        { foundation_m1_b6: { status: 'in_progress', best_accuracy: 0.95 } }
    );
    assert.equal(
        incomplete.find(row => row.tier.id === 'foundation_m1').quests.find(item => item.quest.id === b7.id).state,
        'locked'
    );
    const submittedAttempt = G.computeRoadmap(
        cur.tiers,
        cur.quests,
        { foundation_m1_b6: { status: 'in_progress', bank_attempts: 1, best_accuracy: 0.2 } }
    );
    assert.equal(
        submittedAttempt.find(row => row.tier.id === 'foundation_m1').quests.find(item => item.quest.id === b7.id).state,
        'locked'
    );
    cur.tiers.filter(tier => tier.id.startsWith('foundation_m')).slice(1).forEach(tier => {
        assert.equal(tier.unlock_rules.min_accuracy, 0.7);
    });
    b1.forEach(quest => {
        assert.match(quest.syllabus.lesson_content, /^Bài học chính từ sách: Complete IELTS Bands 4–5/);
        assert.doesNotMatch(quest.syllabus.lesson_content, /(?:Diagnostic|Fluency) Warm-up/);
    });
});

test('B1 final month sequence gives students a remediation session between Mini-Boss and Final Boss', () => {
    const syllabus = require('../js/syllabus-data.js');
    const monthThree = syllabus.foundation.months.find(month => month.month === 3);
    const lastThree = monthThree.sessions.slice(-3);
    assert.deepEqual(lastThree.map(session => session.b), [34, 35, 36]);
    assert.match(lastThree[0].focus, /Mini-Boss/i);
    assert.match(lastThree[1].focus, /Error Clinic/i);
    assert.match(lastThree[2].focus, /Final Boss/i);

    const cur = G.buildCurriculumFromSyllabus(syllabus);
    assert.equal(cur.quests.find(quest => quest.id === 'foundation_m3_b34').is_boss_fight, true);
    assert.equal(cur.quests.find(quest => quest.id === 'foundation_m3_b35').is_boss_fight, false);
    assert.equal(cur.quests.find(quest => quest.id === 'foundation_m3_b36').is_boss_fight, true);
});

test('B2 Intensive: Placement Bypass unlocks B2 Month 1 directly and Month 3 has only 2 Boss Fights (b32, b36)', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const roadLocked = G.computeRoadmap(cur.tiers, cur.quests, {});
    assert.equal(roadLocked.find(r => r.tier.id === 'intensive_m1').state, 'locked');

    const roadBypass = G.computeRoadmap(cur.tiers, cur.quests, {}, ['intensive_m1']);
    const b2m1 = roadBypass.find(r => r.tier.id === 'intensive_m1');
    assert.equal(b2m1.state, 'unlocked');
    assert.equal(b2m1.placement_unlocked, true);

    const b2m3Quests = cur.quests.filter(q => q.tier_id === 'intensive_m3' && q.order >= 30);
    const bosses = b2m3Quests.filter(q => q.is_boss_fight).map(q => q.order);
    assert.deepEqual(bosses, [32, 36]);
});

test('B2 topic labs label Combat and bridge Speaking Part 2 into abstract Part 3 discussion', () => {
    const syllabus = require('../js/syllabus-data.js');
    const monthTwo = syllabus.intensive.months.find(month => month.month === 2);
    const sessions = [15, 18, 21].map(session => monthTwo.sessions.find(item => item.b === session));
    const cur = G.buildCurriculumFromSyllabus(syllabus);

    sessions.forEach(session => {
        assert.match(session.topic, /\(Combat\)$/);
        assert.equal(session.speaking_part3_questions.length, 3);
        const quest = cur.quests.find(item => item.id === `intensive_m2_b${session.b}`);
        const speakingStep = quest.stages.CRAFTING.steps.find(step => step.title === 'Speaking Part 3 — Thảo luận mở rộng');
        assert.ok(speakingStep, `Buổi ${session.b} includes a Part 3 crafting step`);
        session.speaking_part3_questions.forEach(question => assert.ok(speakingStep.body.includes(question)));
    });

    [6, 9].forEach(sessionNumber => {
        const session = syllabus.intensive.months[0].sessions.find(item => item.b === sessionNumber);
        assert.match(session.topic, /\(Combat\)$/);
    });
});

test('C1 Mastery: masteredSkills (8.0+) auto-clears non-boss Reading/Listening quests so students focus on weak skills', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const road = G.computeRoadmap(cur.tiers, cur.quests, {}, ['mastery_m1'], ['reading']);
    const c1m1 = road.find(r => r.tier.id === 'mastery_m1');
    assert.equal(c1m1.state, 'unlocked');
    // Reading quests in C1 auto-clear, while Writing/Boss quests do not
    const readingQ = c1m1.quests.find(q => q.quest.bank_requirement.skill === 'reading' && !q.quest.is_boss_fight);
    const bossQ = c1m1.quests.find(q => q.quest.is_boss_fight);
    if (readingQ) assert.equal(readingQ.auto_cleared, true);
    assert.equal(bossQ.auto_cleared, false);
});

test('C1 graduation uses one L/R/W Boss Fight followed by a non-boss Speaking closeout', () => {
    const syllabus = require('../js/syllabus-data.js');
    const monthThree = syllabus.mastery.months.find(month => month.month === 3);
    const session35 = monthThree.sessions.find(session => session.b === 35);
    const session36 = monthThree.sessions.find(session => session.b === 36);
    assert.match(session35.focus, /L \+ R \+ W/);
    assert.match(session36.focus, /Graduation Speaking Exam/);
    assert.match(session36.detail, /Skill Tree/);

    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const graduationExam = cur.quests.find(quest => quest.id === 'mastery_m3_b35');
    const speakingCloseout = cur.quests.find(quest => quest.id === 'mastery_m3_b36');
    assert.equal(graduationExam.is_boss_fight, true);
    assert.equal(speakingCloseout.is_boss_fight, false);

    const road = G.computeRoadmap(cur.tiers, cur.quests, {}, ['mastery_m3'], ['reading', 'listening']);
    const month = road.find(entry => entry.tier.id === 'mastery_m3');
    const readQuest = month.quests.find(item => item.quest.bank_requirement.skill === 'reading' && !item.quest.is_boss_fight);
    const listenQuest = month.quests.find(item => item.quest.bank_requirement.skill === 'listening' && !item.quest.is_boss_fight);
    assert.equal(readQuest.auto_cleared, true);
    assert.equal(listenQuest.auto_cleared, true);
    assert.equal(month.quests.find(item => item.quest.id === graduationExam.id).auto_cleared, false);
});

test('B2/C1 Writing quests use granular task1/task2 tags and still match Writing TEST_BANK essays', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);
    const b10 = cur.quests.find(q => q.id === 'intensive_m1_b10');
    const b13 = cur.quests.find(q => q.id === 'intensive_m2_b13');
    const b18 = cur.quests.find(q => q.id === 'intensive_m2_b18');
    const b19 = cur.quests.find(q => q.id === 'intensive_m2_b19');
    const b22 = cur.quests.find(q => q.id === 'intensive_m2_b22');
    const b25 = cur.quests.find(q => q.id === 'intensive_m3_b25');
    const c16 = cur.quests.find(q => q.id === 'mastery_m2_b16');

    assert.ok(b10.question_type_tags.includes('task2_discussion'));
    assert.ok(b13.question_type_tags.includes('task1_map'));
    assert.ok(b18.question_type_tags.includes('task2_adv_disadv'));
    assert.ok(b19.question_type_tags.includes('task1_process'));
    assert.ok(b22.question_type_tags.includes('task2_causes_solutions'));
    assert.ok(b22.question_type_tags.includes('task2_two_part'));
    assert.ok(b25.question_type_tags.includes('task1_mixed'));
    assert.ok(c16.question_type_tags.includes('task1_map'));
    assert.ok(c16.question_type_tags.includes('task1_process'));

    const mockBank = [
        { id: 'w1', title: 'Cambridge IELTS 10 Writing Sample', module: 'writing', parts: [{ title: 'Task 2', questions: [{ type: 'essay' }] }] },
        { id: 'w2', title: 'Cambridge IELTS 16 Writing Sample', module: 'writing', parts: [{ title: 'Task 2', questions: [{ type: 'essay' }] }] }
    ];
    assert.equal(G.matchBankTestsForQuest(b22, mockBank).length, 1);
    assert.equal(G.matchBankTestsForQuest(b13, mockBank).length, 1);
    assert.equal(G.matchBankTestsForQuest(c16, mockBank).length, 1);
    assert.match(b13.stages.COMBAT.prompt, /chart, map or process/i);

    const c15 = cur.quests.find(q => q.id === 'mastery_m2_b15');
    const peerStep = c15.stages.CRAFTING.steps.find(step => step.title === '4. Peer Review Rubric (Band 7.0+)');
    assert.ok(peerStep, 'C1 Session 15 includes Band 7.0+ Peer Review Rubric step');
    assert.match(peerStep.body, /Over-generalization/);

    const miniCheckStep = b22.stages.CRAFTING.steps.find(step => step.title.includes('Pre-class Mini-Check (5 phút)'));
    assert.ok(miniCheckStep, 'B2 Session 22 includes Pre-class Mini-Check step');
});


test('computeStreak and checkStreakShield calculate consecutive days and shield rescue', () => {
    const dayMs = 86400000;
    const now = new Date(2026, 11, 1, 10, 0, 0).getTime(); // 2026-12-01 10:00
    const subs = [
        { updated_at: now },
        { updated_at: now - dayMs },
        { updated_at: now - 2 * dayMs }
    ];
    const st = G.computeStreak(subs, { now, hasShield: false });
    assert.equal(st.current, 3);
    assert.equal(st.longest, 3);
    assert.equal(st.activeToday, true);
    assert.equal(st.nextMilestone.days, 7);

    // Missed yesterday, but has Streak Shield
    const missedYesterday = [
        { updated_at: now - 2 * dayMs },
        { updated_at: now - 3 * dayMs }
    ];
    assert.equal(G.computeStreak(missedYesterday, { now, hasShield: false }).current, 0);
    const rescued = G.computeStreak(missedYesterday, { now, hasShield: true });
    assert.equal(rescued.current, 2);
    assert.equal(rescued.shieldUsed, true);
    assert.equal(G.checkStreakShield({ streak_shield: 2 }).hasShield, true);
    assert.equal(G.checkStreakShield({ streak_shield: 0 }).hasShield, false);
});

test('getQuestGemReward calculates base, milestone chest (Buổi 4/8), boss, and mastery bonus', () => {
    const regular = G.getQuestGemReward({ order: 2, syllabus: { session_label: 'Buổi 2' } }, { best_accuracy: 0.7 });
    assert.equal(regular.total, 15);
    assert.equal(regular.isMilestone, false);

    const milestone = G.getQuestGemReward({ order: 4, syllabus: { session_label: 'Buổi 4' } }, { best_accuracy: 0.85 });
    assert.equal(milestone.isMilestone, true);
    assert.equal(milestone.base, 15);
    assert.equal(milestone.chest, 30);
    assert.equal(milestone.masteryBonus, 25);
    assert.equal(milestone.total, 70);

    const boss = G.getQuestGemReward({ is_boss_fight: true, order: 12, syllabus: { session_label: 'Buổi 12' } }, null);
    assert.equal(boss.isMilestone, false);
    assert.equal(boss.total, 50);
});

test('computeWeeklyLeaderboard ranks students by weekly XP and masks full names', () => {
    const now = new Date(2026, 11, 2, 12, 0, 0).getTime(); // Wed Dec 2, 2026
    const lastWeek = now - 7 * 86400000;
    const users = [
        { uid: 'u1', role: 'student', name: 'Nguyen Van An', gems: 100 },
        { uid: 'u2', role: 'student', name: 'Tran Thi Binh', gems: 200 },
        { uid: 't1', role: 'teacher', name: 'Teacher X', gems: 999 }
    ];
    const subs = [
        { uid: 'u1', updated_at: now, status: 'completed' }, // +50
        { uid: 'u1', updated_at: now - 3600000, status: 'submitted' }, // +30 -> 80
        { uid: 'u2', updated_at: now, status: 'submitted' }, // +30
        { uid: 'u2', updated_at: lastWeek, status: 'completed' } // ignored
    ];
    const board = G.computeWeeklyLeaderboard(users, subs, now, 5, 'u2');
    assert.equal(board.length, 2);
    assert.equal(board[0].uid, 'u1');
    assert.equal(board[0].displayName, 'Nguyen An');
    assert.equal(board[0].weeklyXp, 80);
    assert.equal(board[0].rank, 1);
    assert.equal(board[1].uid, 'u2');
    assert.equal(board[1].isCurrentUser, true);
});

test('estimateBandFromProgress updates estimated band as bosses and quests complete', () => {
    const quests = [
        { id: 'q1', is_boss_fight: false },
        { id: 'b1', is_boss_fight: true },
        { id: 'q2', is_boss_fight: false },
        { id: 'b2', is_boss_fight: true }
    ];
    const start = G.estimateBandFromProgress({}, quests);
    assert.equal(start.currentBand, 4.5);
    assert.equal(start.bossCleared, 0);

    const mid = G.estimateBandFromProgress({
        q1: { status: 'completed' },
        b1: { status: 'completed', band: 5.5 }
    }, quests);
    assert.equal(mid.bossCleared, 1);
    assert.equal(mid.currentBand, 6.0);
});


test('book-aligned syllabus marks core unit quests aligned and gap quests supplementary with book recommendations', () => {
    const syllabus = require('../js/syllabus-data.js');
    const cur = G.buildCurriculumFromSyllabus(syllabus);

    const b1Unit1 = cur.quests.find(q => q.id === 'foundation_m1_b2');
    assert.equal(b1Unit1.syllabus.textbook_session.alignment_status, 'aligned');

    const b1Syntax = cur.quests.find(q => q.id === 'foundation_m1_b1');
    assert.equal(b1Syntax.syllabus.textbook_session.alignment_status, 'supplementary');
    assert.match(b1Syntax.syllabus.textbook_session.recommended_material, /Grammar for IELTS/i);

    const b2Map = cur.quests.find(q => q.id === 'intensive_m2_b13');
    assert.equal(b2Map.syllabus.textbook_session.alignment_status, 'supplementary');
    assert.match(b2Map.syllabus.textbook_session.recommended_material, /IELTS Advantage/i);

    const b2Causes = cur.quests.find(q => q.id === 'intensive_m2_b22');
    assert.equal(b2Causes.syllabus.textbook_session.alignment_status, 'supplementary');
    assert.match(b2Causes.syllabus.textbook_session.recommended_material, /Improve Your Skills|Collins Writing/i);

    const c1Inversion = cur.quests.find(q => q.id === 'mastery_m2_b13');
    assert.equal(c1Inversion.syllabus.textbook_session.alignment_status, 'supplementary');
    assert.match(c1Inversion.syllabus.textbook_session.recommended_material, /Advanced Grammar in Use/i);
});
