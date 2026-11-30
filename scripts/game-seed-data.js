'use strict';
// Mock content for Tier 1 "The Camp": 2 Quests + 1 Boss Fight.
const { TIERS } = require('../js/game-engine.js');

const TIER_ID = 'tier_1_camp';

const quest1 = {
  id: 'camp_q1_daily_routine_tfng',
  tier_id: TIER_ID,
  order: 1,
  title: 'Morning Routines',
  topic_tag: 'daily_life',
  question_type_tags: ['tfng'],
  is_side_quest: false,
  is_boss_fight: false,
  unlock_condition: { type: 'none' },
  syllabus: {
    chapter_label: 'Chapter 1 · B1 Foundation',
    level_label: 'Level 1',
    session_label: 'Chapter 1 · Level 1',
    lesson_content: 'Đọc hiểu chủ đề thói quen buổi sáng, phân biệt TRUE / FALSE / NOT GIVEN trên đề Reading trong Test Bank và thu thập collocations.',
    learning_outcome: 'Đạt ≥ 60% bài Reading T/F/NG (trong Test Bank hoặc Briefing) và viết bài Opinion ≥ 150 từ dùng tối thiểu 3 Loot.'
  },
  bank_requirement: { skill: 'reading', question_types: ['tfng', 'ynng'], min_accuracy: 0.6 },
  stages: {
    BRIEFING: {
      skill: 'reading',
      question_type: 'tfng',
      instructions_vi: 'Đọc đoạn văn và chọn TRUE / FALSE / NOT GIVEN. Highlight 5–7 cụm từ hay để lưu vào Vocab Bank (Loot).',
      passage: 'Many people believe that a good morning routine sets the tone for the whole day. Surveys show that those who wake up at a fixed time tend to feel less stressed at work. Some people exercise before breakfast, while others prefer to spend a few quiet minutes planning their schedule. Experts warn, however, that checking a phone immediately after waking up can increase anxiety. Most families in the study said they eat breakfast together only at weekends because of busy work timetables.',
      questions: [
        { id: 1, text: 'A fixed wake-up time is linked to lower stress at work.', answer: 'TRUE' },
        { id: 2, text: 'Everyone in the survey exercises before breakfast.', answer: 'FALSE' },
        { id: 3, text: 'Checking a phone after waking up can raise anxiety.', answer: 'TRUE' },
        { id: 4, text: 'Most families have breakfast together on weekdays.', answer: 'FALSE' },
        { id: 5, text: 'Morning routines are more important for teenagers than adults.', answer: 'NOT GIVEN' }
      ],
      loot_candidates: [
        { text: 'sets the tone for the whole day', hint: 'collocation: set the tone' },
        { text: 'a fixed time', hint: 'collocation' },
        { text: 'feel less stressed', hint: 'comparative + adjective' },
        { text: 'spend a few quiet minutes', hint: 'spend + time + V-ing/noun' },
        { text: 'increase anxiety', hint: 'verb + noun collocation' },
        { text: 'busy work timetables', hint: 'adjective + noun' }
      ]
    },
    CRAFTING: {
      steps: [
        { title: 'Tìm từ khoá', body: 'Gạch chân keyword trong câu hỏi (fixed wake-up time, lower stress) rồi tìm paraphrase trong đoạn văn.' },
        { title: 'So sánh ý nghĩa', body: 'TRUE nếu cùng ý, FALSE nếu ngược ý, NOT GIVEN nếu đoạn văn không đề cập.' },
        { title: 'Chú ý từ tuyệt đối', body: '"Everyone", "all", "only" thường dẫn đến FALSE hoặc NOT GIVEN.' }
      ],
      paraphrase_pairs: [
        { original: 'wake up at a fixed time', paraphrase: 'get up at the same time every day' },
        { original: 'feel less stressed', paraphrase: 'experience lower stress levels' },
        { original: 'increase anxiety', paraphrase: 'make people more anxious' }
      ],
      tone_note: 'Giọng văn trung tính, dựa trên khảo sát (surveys show, experts warn).'
    },
    COMBAT: {
      skill: 'writing',
      task: 'task2_opinion',
      instructions_vi: 'Viết 150–200 từ. Dùng ít nhất 3 Loot đã lưu.',
      prompt: 'Some people think a fixed morning routine improves health and productivity. To what extent do you agree or disagree?',
      min_words: 150,
      min_loot_used: 3
    }
  }
};

const quest2 = {
  id: 'camp_q2_home_life_headings',
  tier_id: TIER_ID,
  order: 2,
  title: 'Life at Home',
  topic_tag: 'daily_life',
  question_type_tags: ['matching_headings'],
  is_side_quest: false,
  is_boss_fight: false,
  unlock_condition: { type: 'previous_quest', quest_id: quest1.id, min_accuracy: 0.6 },
  syllabus: {
    chapter_label: 'Chapter 1 · B1 Foundation',
    level_label: 'Level 2',
    session_label: 'Chapter 1 · Level 2',
    lesson_content: 'Luyện kỹ năng tìm Main Idea cho Matching Headings trên đề Reading Test Bank và viết bài Discussion về cuộc sống gia đình.',
    learning_outcome: 'Đạt ≥ 60% Matching Headings (trong Test Bank hoặc Briefing) và viết bài Discussion ≥ 150 từ dùng tối thiểu 3 Loot.'
  },
  bank_requirement: { skill: 'reading', question_types: ['matching_headings'], min_accuracy: 0.6 },
  stages: {
    BRIEFING: {
      skill: 'reading',
      question_type: 'matching_headings',
      instructions_vi: 'Chọn heading phù hợp cho mỗi đoạn (A–D). Có 1 heading thừa. Lưu 5–7 Loot.',
      passage: [
        { label: 'A', text: 'Sharing household chores has become a common agreement among young couples. Instead of one person doing everything, tasks are divided according to free time and personal preference.' },
        { label: 'B', text: 'Rising rents have forced many young adults to remain in their parents\' homes for longer. While this saves money, it can reduce independence and create tension over shared space.' },
        { label: 'C', text: 'Smart devices such as voice assistants and robot vacuums are transforming domestic life, saving time but also raising concerns about privacy.' },
        { label: 'D', text: 'Neighbours who once knew each other well now rarely speak. Community events and shared gardens are being used to rebuild a sense of belonging.' }
      ],
      headings: [
        { id: 'i', text: 'Technology makes housework easier but raises worries' },
        { id: 'ii', text: 'Dividing domestic work fairly' },
        { id: 'iii', text: 'The cost of living keeps families under one roof' },
        { id: 'iv', text: 'Rebuilding neighbourhood bonds' },
        { id: 'v', text: 'The health benefits of cooking at home' }
      ],
      questions: [
        { id: 1, text: 'Paragraph A', answer: 'ii' },
        { id: 2, text: 'Paragraph B', answer: 'iii' },
        { id: 3, text: 'Paragraph C', answer: 'i' },
        { id: 4, text: 'Paragraph D', answer: 'iv' }
      ],
      loot_candidates: [
        { text: 'sharing household chores', hint: 'collocation' },
        { text: 'according to personal preference', hint: 'linking phrase' },
        { text: 'rising rents', hint: 'adjective + noun' },
        { text: 'reduce independence', hint: 'verb + noun' },
        { text: 'raising concerns about privacy', hint: 'raise concerns about' },
        { text: 'a sense of belonging', hint: 'noun phrase' },
        { text: 'transforming domestic life', hint: 'verb + noun' }
      ]
    },
    CRAFTING: {
      steps: [
        { title: 'Đọc câu đầu và câu cuối', body: 'Main idea thường nằm ở câu đầu hoặc câu kết đoạn.' },
        { title: 'Loại heading thừa', body: 'Heading nói về chi tiết nhỏ hoặc không có trong đoạn văn thường là distractor.' },
        { title: 'Nhận diện paraphrase', body: 'Heading hiếm khi lặp lại từ trong đoạn: "chores" → "domestic work".' }
      ],
      paraphrase_pairs: [
        { original: 'household chores', paraphrase: 'domestic work' },
        { original: 'rising rents', paraphrase: 'the cost of living' },
        { original: 'sense of belonging', paraphrase: 'neighbourhood bonds' }
      ],
      tone_note: 'Giọng văn mô tả xu hướng xã hội, trung lập.'
    },
    COMBAT: {
      skill: 'writing',
      task: 'task2_discussion',
      instructions_vi: 'Viết 150–200 từ. Dùng ít nhất 3 Loot đã lưu.',
      prompt: 'Some people say young adults should live independently as soon as possible, while others believe living with parents is better. Discuss both views and give your opinion.',
      min_words: 150,
      min_loot_used: 3
    }
  }
};

const boss = {
  id: 'camp_boss_daily_life',
  tier_id: TIER_ID,
  order: 3,
  title: 'Boss Fight: Daily Life Guardian',
  topic_tag: 'daily_life',
  question_type_tags: ['tfng', 'matching_headings'],
  is_side_quest: false,
  is_boss_fight: true,
  unlock_condition: { type: 'all_quests_completed', quest_ids: [quest1.id, quest2.id], min_accuracy: 0.6 },
  syllabus: {
    chapter_label: 'Chapter 1 · B1 Foundation',
    level_label: 'Boss Fight (Level 3)',
    session_label: 'Chapter 1 · Boss Fight',
    lesson_content: 'Tổng ôn T/F/NG + Matching Headings từ Test Bank, kết hợp viết bài Task 2 Opinion kiểm tra đầu ra toàn Chapter 1 (B1).',
    learning_outcome: 'Đạt ≥ 70% Reading tổng hợp và được Game Master duyệt bài Combat để mở khoá Chapter 2 · B2 (Band 5.5–6.5).'
  },
  bank_requirement: { skill: 'reading', question_types: ['tfng', 'matching_headings'], min_accuracy: 0.7 },
  stages: {
    BRIEFING: {
      skill: 'reading',
      question_type: 'tfng',
      instructions_vi: 'Boss Fight: chọn TRUE / FALSE / NOT GIVEN. Đạt ≥ 70% để mở Tier 2.',
      passage: 'Public libraries are changing. Many now offer free internet, language classes and quiet study rooms. Visitor numbers in city libraries have risen by a third over five years, mainly among people aged 18 to 30. However, rural libraries have reported a decline because of long travel distances. Librarians say that reading hours at home have dropped, although borrowing of audiobooks is increasing.',
      questions: [
        { id: 1, text: 'Libraries now offer services beyond lending books.', answer: 'TRUE' },
        { id: 2, text: 'Visitor numbers in city libraries have doubled.', answer: 'FALSE' },
        { id: 3, text: 'Rural libraries are less visited because of distance.', answer: 'TRUE' },
        { id: 4, text: 'Audiobook borrowing is falling.', answer: 'FALSE' },
        { id: 5, text: 'Most library visitors are university students.', answer: 'NOT GIVEN' }
      ],
      loot_candidates: [
        { text: 'free internet', hint: 'adjective + noun' },
        { text: 'quiet study rooms', hint: 'noun phrase' },
        { text: 'risen by a third', hint: 'statistics language' },
        { text: 'a decline because of', hint: 'cause phrase' },
        { text: 'long travel distances', hint: 'adjective + noun' }
      ]
    },
    CRAFTING: {
      steps: [
        { title: 'Kiểm tra số liệu', body: '"By a third" khác "doubled" → FALSE.' },
        { title: 'Phân biệt FALSE và NOT GIVEN', body: 'FALSE: đoạn văn nói ngược lại. NOT GIVEN: đoạn văn không đề cập.' }
      ],
      paraphrase_pairs: [
        { original: 'risen by a third', paraphrase: 'grown by 33%' },
        { original: 'decline', paraphrase: 'fall in visitors' }
      ],
      tone_note: 'Giọng báo cáo, dùng số liệu để hỗ trợ xu hướng.'
    },
    COMBAT: {
      skill: 'writing',
      task: 'task2_opinion',
      instructions_vi: 'Viết 180–220 từ. Dùng ít nhất 3 Loot. Giáo viên sẽ chấm: Approve & Unlock Next hoặc Trigger Revive.',
      prompt: 'Public libraries are no longer necessary because people can find information online. To what extent do you agree or disagree?',
      min_words: 180,
      min_loot_used: 3
    }
  }
};

module.exports = { TIER_ID, tiers: TIERS.map(t => ({ ...t })), quests: [quest1, quest2, boss] };
