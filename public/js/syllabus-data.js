(function(root,factory){
  const data=factory();
  if(root) root.SYLLABUS_DATA=data;
  if(typeof module!=='undefined'&&module.exports) module.exports=data;
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null,function(){
    const SYLLABUS_DATA = {
      foundation: {
        badge: 'KHÓA 1 • TRÌNH ĐỘ B1 → ĐẦU RA 4.0 – 5.5',
        title: 'IELTS Foundation — 3 Tháng (12 Tuần • 36 Buổi)',
        ratioText: 'Tỷ trọng: 70% Reading & Listening • 30% Writing & Speaking • Combat chủ đề với từ vựng vừa loot',
        rlPct: 70,
        wsPct: 30,
        materials: {
          primary: 'Complete IELTS Bands 4–5',
          supplementary: 'Cambridge IELTS 7–9 (đề thi tính giờ)',
          guidance: 'Lộ trình 36 buổi đi lần lượt theo 10 Unit của Complete IELTS Bands 4–5; mỗi buổi gắn task/kỹ năng và trang trong Unit tương ứng. Chủ điểm hoặc kỹ thuật ngoài sách được ghi là phần mở rộng, không gán thành nội dung sách, và có sách bổ trợ đề xuất khi cần. Trước buổi học, giao từ vựng/ngữ pháp trọng tâm và 1–2 micro-skill ngắn; giữ khoảng 60–70% bài nhỏ có đáp án cố định. Trong lớp, dùng lead-in, thảo luận cặp/nhóm và hướng dẫn bài lớn. Sau buổi, giao Exam Task tính giờ; với Listening mở audio/transcript sau khi nộp. Dùng checklist hoặc bài mẫu do giáo viên biên soạn thay cho các bài mẫu Writing cũ.'
        },
        months: [
          {
            month: 1,
            title: 'Tháng 1 — THE CAMP: Xây nền & phản xạ cơ bản (Buổi 1–12)',
            goal: 'Mục tiêu Bloom: Remember & Understand. Ngữ cảnh: đời sống cá nhân. Tháng 1 cung cấp giàn giáo câu và từ nối tối đa.',
            sessions: [
              {
                w: 1, b: 1, mode: 'Live 1', focus: 'Reading + Grammar', topic: 'Cấu trúc câu & Syntax Chunking', topic_tag: 'Daily Life',
                learning_outcome: 'Viết lại 5 câu đơn thành câu ghép đúng ngữ pháp bằng Although, Because, However và Which.',
                detail: 'Briefing: đọc 5 câu dài chủ đề Daily Life. Crafting: cắt cụm S–V–O, nhận diện mệnh đề phụ. Combat: viết lại 5 câu đơn thành câu ghép đúng ngữ pháp.',
                crafting: {
                  steps: [
                    { title: 'Bước 1: Cắt cụm S–V–O', body: 'Tìm Chủ ngữ (S) và Động từ chính (V) trong 5 câu ở Stage 1; tách riêng các cụm mở đầu Despite..., Although..., After....' },
                    { title: 'Bước 2: Soi bẫy T/F/NG', body: 'So sánh từ khóa câu hỏi với bài đọc: khớp nghĩa = TRUE, trái nghĩa = FALSE, không có căn cứ = NOT GIVEN.' }
                  ],
                  paraphrase_pairs: [
                    { original: 'hectic schedule', paraphrase: 'busy schedule' },
                    { original: 'commute to work', paraphrase: 'travel to work' },
                    { original: 'big cities', paraphrase: 'urban areas' },
                    { original: 'skips morning exercise', paraphrase: 'tries to set aside 30 minutes to exercise', relation_vi: 'Trái nghĩa' }
                  ],
                  tone_note: 'Văn phong tự nhiên, đời thường (Daily Life). Tập trung nối hai vế câu bằng Although, Despite, Because và Which.'
                },
                combat: {
                  skill: 'writing', task: 'sentence_building', min_words: 60, min_loot_used: 3,
                  instructions_vi: 'Viết một đoạn ngắn (60–80 từ) mô tả một ngày bận rộn của bạn. Dùng ít nhất 3 cụm Loot và 2 từ nối câu ghép/phức (Although, Because, However, Which).',
                  prompt: 'Describe your typical busy day at school or work. How do you relax after a long day? Use at least 3 Loot phrases and 2 linking words such as “Although”, “Because”, or “Which”.'
                }
              },
              { w: 1, b: 2, mode: 'Live 2', focus: 'Listening + Speaking', topic: 'Spelling, Number & Part 1 Form Fill', detail: 'Briefing: nghe hội thoại thuê phòng và đăng ký CLB. Crafting: lọc số 13/30, đuôi -s và chính tả tên riêng. Combat: đóng vai điền form thông tin của bản thân.' },
              { w: 1, b: 3, mode: 'LMS Lab 1', focus: 'Combat Output', topic: 'Education & Daily Life (Combat)', detail: 'Briefing: ôn 10 collocations loot từ buổi 1–2. Crafting: dùng khung Direct Answer + Reason. Combat: trả lời 6 câu Speaking Part 1 bằng because và especially.' },
              { w: 2, b: 4, mode: 'Live 1', focus: 'Reading Core', topic: 'Scanning & Note/Table Completion', detail: 'Briefing: bài đọc 300 từ về lịch trình hoặc khóa học. Crafting: gạch từ khóa và dự đoán từ loại. Combat: hoàn thành 10 câu Note/Table NO MORE THAN TWO WORDS.' },
              { w: 2, b: 5, mode: 'Live 2', focus: 'Listening Core', topic: 'Predicting Answers & Self-Correction Traps', detail: 'Briefing: nghe Part 1 có từ báo hiệu người nói đổi ý. Crafting: phân tích sorry, I mean, used to và actually. Combat: bắt đáp án cuối sau khi người nói tự sửa.' },
              { w: 2, b: 6, mode: 'LMS Lab 2', focus: 'Combat Output', topic: 'Work & Leisure (Combat)', detail: 'Briefing: review loot nghề nghiệp và sở thích. Crafting: mở rộng câu bằng When, If và Although. Combat: Speaking Part 1 và đoạn viết 60 từ.' },
              { w: 3, b: 7, mode: 'Live 1', focus: 'Reading Core', topic: 'True / False / Not Given (Passage 1)', detail: 'Briefing: Passage 1 ngắn. Crafting: phân biệt khớp nghĩa, trái nghĩa hoàn toàn và thiếu căn cứ. Combat: làm 7 câu TFNG và gạch dòng chứa bằng chứng.' },
              { w: 3, b: 8, mode: 'Live 2', focus: 'Listening Core', topic: 'Places, Accommodation & Number Traps', detail: 'Briefing: nghe chủ đề thuê nhà và đặt khách sạn. Crafting: phân biệt giá tiền, mã bưu, ngày tháng và địa chỉ. Combat: điền 10 chỗ trống ở tốc độ 1.0x.' },
              { w: 3, b: 9, mode: 'LMS Lab 3', focus: 'Combat Output', topic: 'Housing & Cities (Combat)', detail: 'Briefing: loot 7 tính từ mô tả nơi ở. Crafting: so sánh nơi ở hiện tại và quê hương. Combat: Speaking Hometown/Accommodation và 5 câu mô tả nhà ở.' },
              { w: 4, b: 10, mode: 'Live 1', focus: 'Reading Core', topic: 'Short Answer Questions & Paraphrasing', detail: 'Briefing: bài đọc chủ đề đời sống. Crafting: đối chiếu câu hỏi với bài đọc bằng đồng nghĩa và đổi từ loại. Combat: trả lời 8 câu Short Answer.' },
              { w: 4, b: 11, mode: 'Live 2', focus: 'Listening Core', topic: 'Tăng tốc Listening Part 1', detail: 'Briefing: 2 bài Listening Part 1 liên tiếp. Crafting: phân tích âm, chính tả và bẫy ở từng câu sai. Combat: shadowing nhẹ 3 câu khó và đạt mục tiêu 8–10/10.' },
              { w: 4, b: 12, mode: 'LMS Lab 4', focus: 'Boss Fight', topic: 'BOSS FIGHT: Đánh giá Nền tảng', learning_outcome: 'Hoàn thành Listening Part 1 (10 câu), Reading Passage 1 (13 câu) và Speaking Part 1 (5 phút).', detail: 'Test: Listening Part 1 10 câu + Reading Passage 1 13 câu + Speaking Part 1 5 phút. Unlock: đạt 70%; Mastery: đạt 80%. Revive 60–69%: sửa lỗi và làm lại phần sai.' }
            ]
          },
          {
            month: 2,
            title: 'Tháng 2 — THE FRONTIER: Kỹ thuật trung cấp & đoạn văn (Buổi 13–24)',
            goal: 'Mục tiêu Bloom: Apply. Ngữ cảnh xã hội và cộng đồng. Giảm 50% giàn giáo hỗ trợ so với Tháng 1.',
            sessions: [
              { w: 5, b: 13, mode: 'Live 1', focus: 'Reading + Writing Intro', topic: 'Flowchart/Diagram & Đọc biểu đồ', detail: 'Briefing: quy trình và biểu đồ cột/đường. Crafting: thứ tự, mũi tên, từ vựng tăng và giảm. Combat: hoàn thành 1 Diagram và viết 3 câu mô tả số liệu.' },
              { w: 5, b: 14, mode: 'Live 2', focus: 'Listening Core', topic: 'Chiến thuật Multiple Choice 1 đáp án', detail: 'Briefing: Listening Part 2 và MCQ ngắn. Crafting: loại hai distractor nửa đúng nửa sai hoặc sai thì. Combat: làm 8 câu và giải thích vì sao loại.' },
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Combat Output', topic: 'Tourism & Events (Combat)', detail: 'Briefing: loot 8 cụm du lịch và lễ hội. Crafting: khung Who–Where–What happened–Feeling. Combat: Speaking Part 2 rút gọn 1–1.5 phút.' },
              { w: 6, b: 16, mode: 'Live 1', focus: 'Reading Core', topic: 'Matching Headings cơ bản', detail: 'Briefing: 4 đoạn văn 100–120 từ. Crafting: tìm Topic Sentence và gạch ví dụ/số liệu phụ. Combat: nối 4–5 tiêu đề, phân biệt Main idea và Detail.' },
              { w: 6, b: 17, mode: 'Live 2', focus: 'Listening + Speaking', topic: 'Map Labelling & Mô tả địa điểm', detail: 'Briefing: Listening Part 2 dạng Map. Crafting: nạp 10 giới từ phương hướng. Combat: điền 6 vị trí và tự miêu tả đường đi.' },
              { w: 6, b: 18, mode: 'LMS Lab 6', focus: 'Combat Output', topic: 'Town Planning & Places (Combat)', detail: 'Briefing: ôn vị trí và cơ sở hạ tầng. Crafting: was replaced by và was expanded. Combat: nói về nơi công cộng và viết 4 câu mô tả thay đổi.' },
              { w: 7, b: 19, mode: 'Live 1', focus: 'Reading + Listening', topic: 'Matching Features & Nghe Ngắt/Nối', detail: 'Briefing: Listening Part 3 và Reading Matching Names. Crafting: phân biệt giọng nói và ý kiến đồng ý hoặc phản đối. Combat: hoàn thành Matching Features 5–6 câu.' },
              { w: 7, b: 20, mode: 'Live 2', focus: 'Reading + Writing', topic: 'Matching Information & Câu phức', detail: 'Briefing: bài Reading 4 đoạn. Crafting: chuyển câu đơn thành câu phức bằng Although, Which và Because. Combat: tìm 5 thông tin và viết 5 câu phức.' },
              { w: 7, b: 21, mode: 'LMS Lab 7', focus: 'Combat Output', topic: 'Technology & History (Combat)', detail: 'Briefing: loot 8 từ công nghệ và lịch sử. Crafting: lập luận một chiều về lợi ích hoặc tác hại. Combat: nói về món đồ công nghệ yêu thích và 3 câu Speaking Part 3.' },
              { w: 8, b: 22, mode: 'Live 1', focus: 'Reading + Writing', topic: 'Summary Completion & Khung đoạn PEEL', learning_outcome: 'Viết một đoạn PEEL 80–100 từ về thói quen ngủ, có Point, Explain, Example, Link.', detail: 'Briefing: Summary Completion. Crafting: phân tích logic Point–Explain–Example–Link. Combat: viết đoạn Body Paragraph 80–100 từ.' },
              { w: 8, b: 23, mode: 'Live 2', focus: 'Listening Stamina', topic: 'Duy trì Listening Part 1 → Part 2', detail: 'Briefing: Listening Part 1 và 2 bấm giờ. Crafting: tận dụng 30 giây chuyển đoạn để đọc câu hỏi. Combat: chữa lỗi và đạt mục tiêu 14–16/20 câu.' },
              { w: 8, b: 24, mode: 'LMS Lab 8', focus: 'Boss Fight', topic: 'BOSS FIGHT: Mid-Course Assessment', learning_outcome: 'Hoàn thành Listening P1–P2, Reading P1–P2, một đoạn PEEL và Speaking P1–P2.', detail: 'Test: Listening P1–P2 20 câu + Reading P1–P2 26 câu + đoạn PEEL + Speaking P1–P2. Học viên phải sửa PEEL theo feedback trước khi qua Tháng 3. Unlock mục tiêu >=70%.' }
            ]
          },
          {
            month: 3,
            title: 'Tháng 3 — THE CITADEL: Tăng tốc & chốt đầu ra 5.0–5.5 (Buổi 25–36)',
            goal: 'Mục tiêu Bloom: Analyze. Gỡ giàn giáo, tối ưu Reading/Listening và dùng khung Writing an toàn.',
            sessions: [
              { w: 9, b: 25, mode: 'Live 1', focus: 'Listening Part 2–3', topic: 'Multiple Choice 2 đáp án & chiến thuật P2', detail: 'Briefing: dạng chọn 2 trong 5 đáp án. Crafting: gom nhóm lựa chọn cùng trường nghĩa. Combat: hoàn thành 3 bài Pick from a list.' },
              { w: 9, b: 26, mode: 'Live 2', focus: 'Listening Part 4', topic: 'Academic Lecture Note Completion', detail: 'Briefing: bài giảng học thuật chậm vừa. Crafting: bám Signposting language. Combat: điền 10 chỗ trống, mục tiêu 5–6/10 câu dễ.' },
              { w: 9, b: 27, mode: 'LMS Lab 9', focus: 'Combat Output', topic: 'Nature & Wildlife (Combat)', learning_outcome: 'Nói 1–2 phút về thiên nhiên và viết ghép 2 đoạn thân bài PEEL (140–160 từ).', detail: 'Briefing: loot 8 collocations môi trường và động vật. Crafting: brainstorm 2 ý bảo vệ môi trường và nối 2 đoạn PEEL. Combat: Speaking Part 2 + viết ghép 2 đoạn thân bài PEEL (140–160 từ) làm bước đệm trước Full Essay.' },
              { w: 10, b: 28, mode: 'Live 1', focus: 'Reading + Writing', topic: 'Cấu trúc Passage 3 & Opinion Essay', detail: 'Briefing: Passage 3 làm câu dễ. Crafting: khung 4 đoạn Agree/Disagree. Combat: lập dàn ý, viết Mở bài và 1 Thân bài.' },
              { w: 10, b: 29, mode: 'Live 2', focus: 'Writing Task 1', topic: 'Mô tả xu hướng Task 1 (Line/Bar)', detail: 'Briefing: Line Graph và Bar Chart. Crafting: công thức xu hướng và Overview 2 câu. Combat: viết bài Task 1 150 từ trong 25 phút.' },
              { w: 10, b: 30, mode: 'LMS Lab 10', focus: 'Combat Output', topic: 'Society & Media (Combat)', learning_outcome: 'Viết Opinion Essay ~250 từ về truyền thông, dùng dẫn chứng và ý kiến cân bằng.', detail: 'Briefing: tin ngắn về mạng xã hội. Crafting: ghép 2 đoạn PEEL. Combat: viết Opinion Essay khoảng 250 từ và thảo luận Part 3.' },
              { w: 11, b: 31, mode: 'Live 1', focus: 'Reading Sprint', topic: 'Phân bổ 60 phút đạt 20–23/40 Reading', detail: 'Briefing: Full Reading 40 câu. Crafting: P1 18 phút, P2 22 phút, P3 20 phút và làm câu dễ trước. Combat: thi 60 phút và phân tích theo dạng bài.' },
              { w: 11, b: 32, mode: 'Live 2', focus: 'Listening Sprint', topic: 'Tăng tốc gom 23/40 câu đúng Listening', detail: 'Briefing: Full Listening 40 câu. Crafting: mục tiêu P1 8/10, P2 6/10, P3 4/10, P4 5/10. Combat: thi 30 phút và soát chính tả và số nhiều.' },
              { w: 11, b: 33, mode: 'LMS Lab 11', focus: 'Computer Test', topic: 'Luyện nối âm & giao diện thi máy', detail: 'Briefing: mô phỏng highlight, notes, copy và paste. Crafting: sửa linking sounds ở P1 và P4. Combat: mini-test trên máy tính.' },
              { w: 12, b: 34, mode: 'Live 1', focus: 'Mini-Boss', topic: 'MINI-BOSS: Listening + Reading + Writing', detail: 'Test liên hoàn 3 kỹ năng trong 2 tiếng 30 phút. GV trả feedback 1-1 để xác định lỗi cần sửa trước Final Boss.' },
              { w: 12, b: 35, mode: 'Live 2', focus: 'Error Clinic', topic: 'Error Clinic: R/L, Map/Process & Mini-Boss Remediation', detail: 'Briefing: rà feedback Mini-Boss và phân loại lỗi. Crafting: luyện tập đích điểm R/L, Map/Process. Combat: sửa lỗi ưu tiên và lập kế hoạch làm lại trước Final Boss.' },
              { w: 12, b: 36, mode: 'LMS Lab 12', focus: 'Final Boss Fight', topic: 'BOSS FIGHT: Đánh giá đầu ra 5.0–5.5', learning_outcome: 'Hoàn thành đánh giá cuối khóa 4 kỹ năng và xác định mục tiêu band tiếp theo.', detail: 'Test: Full Mock 4 kỹ năng chuẩn phòng thi. Reward: Skill Tree trước–sau, chứng nhận hoàn thành Tier 1 và mở khóa Khóa B2.' }
            ]
          }
        ]
      },
      intensive: {
        badge: 'KHÓA 2 • TRÌNH ĐỘ B2 → ĐẦU RA 5.5 – 6.5',
        title: 'IELTS Intensive — 3 Tháng (12 Tuần • 36 Buổi)',
        ratioText: 'Tỷ trọng: 65% Writing (3D Map/Process/Charts + 4 dạng Task 2) & Speaking Part 2–3 • 35% Reading & Listening dạng bẫy khó',
        rlPct: 35,
        wsPct: 65,
        materials: {
          primary: 'Complete IELTS Bands 5–6.5',
          supplementary: 'Cambridge IELTS 10–15 (đề thi tính giờ)',
          guidance: 'Lộ trình 36 buổi đi lần lượt theo 8 Unit có trong Complete IELTS Bands 5–6.5; mỗi buổi gắn task/kỹ năng và trang trong Unit tương ứng. Chủ điểm hoặc kỹ thuật ngoài sách được ghi là phần mở rộng, không gán thành nội dung sách, và có sách bổ trợ đề xuất khi cần. Chỉ giữ khoảng 20–30% micro-skill thật sự có giá trị (ưu tiên paraphrasing, collocations và grammar); gộp các bước Writing thành checklist ngắn. Lead-in và thảo luận cặp/nhóm để trên lớp. Sau buổi, dùng đề Cambridge tính giờ để rèn sức bền.'
        },
        months: [
          {
            month: 1,
            title: 'Tháng 1 (Tuần 1–4 • Buổi 1–12): Chuẩn Hóa Writing Task 1–2 B2 & Phá Bẫy R/L',
            goal: 'Làm chủ biểu đồ Dynamic/Static, bài luận Opinion/Discussion, công thức A-R-E-C cho Speaking Part 3 và các dạng bẫy YNNG / Multi-MCQ.',
            sessions: [
              { w: 1, b: 1, mode: 'Live 1', focus: 'Writing Core (Task 1) + Reading', topic: 'Dynamic Charts (Line/Bar theo thời gian)', detail: 'Cách chia 2 đoạn Body theo giai đoạn hoặc nhóm xu hướng để đạt Task Achievement 6.5; 5 cấu trúc mô tả xu hướng B2+.' },
              { w: 1, b: 2, mode: 'Live 2', focus: 'Speaking Core (Part 1–2) + Listening', topic: 'Fluency & 4 Bẫy Distractors trong Listening', detail: 'Mở rộng câu trả lời Speaking bằng Discourse Markers; giải phẫu 4 loại bẫy trong Listening Part 2 & 3.' },
              { w: 1, b: 3, mode: 'LMS Lab 1', focus: 'Nộp Writing + Speaking (Chấm 1-1) & R/L', topic: 'Grading Review Feedback 01', detail: 'Viết 1 bài Dynamic Line/Bar (160 từ) + Ghi âm Speaking Part 1–2 + 1 bài Listening Distractor Analysis trên LMS.' },
              { w: 2, b: 4, mode: 'Live 1', focus: 'Writing Core (Task 2) + Reading YNNG', topic: 'Opinion Essay (Agree / Disagree)', detail: 'Lập luận 2 đoạn Body chặt chẽ cho dạng Agree/Disagree; phân biệt thái độ tác giả trong Yes / No / Not Given (P2–P3).' },
              { w: 2, b: 5, mode: 'Live 2', focus: 'Speaking Core (Part 2–3) + Listening MCQ', topic: 'Công thức A-R-E-C cho Part 3 & Pick 2 of 5', detail: 'Trả lời câu hỏi thảo luận Speaking Part 3 (Answer – Reason – Example – Consequence); xử lý dạng Choose TWO letters (A–E).' },
              { w: 2, b: 6, mode: 'LMS Lab 2', focus: 'Nộp Writing + Speaking (Chấm 1-1) & R/L', topic: 'Education & Technology (Combat)', detail: 'Viết bài Opinion Essay (260 từ) + Thu âm Speaking Part 2–3 Sim + 1 Passage Reading YNNG & Listening Multi-MCQ.' },
              { w: 3, b: 7, mode: 'Live 1', focus: 'Writing Core (Task 1) + Reading', topic: 'Static Charts & Matching Information', detail: 'Cấu trúc so sánh gấp đôi/chênh lệch lớn cho biểu đồ tĩnh (Pie/Table); chiến thuật làm Matching Information (Reading P2–P3).' },
              { w: 3, b: 8, mode: 'Live 2', focus: 'Speaking Core + Listening Map Nâng Cao', topic: 'Describing Architecture & Complex Maps', detail: 'Từ vựng B2+ chủ đề Urban Planning cho Speaking Part 2–3; chinh phục sơ đồ Map Labelling nhiều khu vực.' },
              { w: 3, b: 9, mode: 'LMS Lab 3', focus: 'Nộp Writing + Speaking (Chấm 1-1) & R/L', topic: 'Cities & Infrastructure (Combat)', detail: 'Viết 1 bài Table/Pie Chart + Ghi âm Speaking chủ đề Buildings + 1 bài Reading Matching Info & Listening Map Grid.' },
              { w: 4, b: 10, mode: 'Live 1', focus: 'Writing Core (Task 2) + Sửa Bài Trực Tiếp', topic: 'Discuss Both Views & Give Your Opinion', detail: 'Giữ giọng văn khách quan ở 2 đoạn thảo luận và nêu rõ lập trường cá nhân; chữa lỗi Coherence & Cohesion của lớp.' },
              { w: 4, b: 11, mode: 'Live 2', focus: 'Speaking Core (Part 3) + Listening Part 3', topic: 'Ngôn ngữ So sánh & Thái độ trong Hội thoại', detail: 'So sánh Quá khứ vs Hiện tại, Người trẻ vs Người lớn trong Speaking Part 3; bắt thái độ qua ngữ điệu Listening Part 3.' },
              { w: 4, b: 12, mode: 'LMS Lab 4', focus: 'Kiểm tra Cuối Tháng 1 (Progress Test 01)', topic: 'Đánh giá mốc 5.5–6.0', detail: '1 đề Reading + Listening + 1 bài Writing Task 2 + 1 bản thu Speaking Part 2–3 chấm chi tiết theo 4 tiêu chí.' }
            ]
          },
          {
            month: 2,
            title: 'Tháng 2 (Tuần 5–8 • Buổi 13–24): Làm Chủ 3D Map/Process, 4 Dạng Task 2 & Phản Xạ Speaking B2+',
            goal: 'Sử dụng thành thạo mô hình 3D Map & 3D Process cho Task 1, kỹ thuật gộp đề Cue Card cho Speaking Part 2 và giải Summary có Wordlist.',
            sessions: [
              { w: 5, b: 13, mode: 'Live 1', focus: 'Writing Core (3D Map Task 1)', topic: 'So sánh Bản đồ Before & After trên mô hình 3D', detail: 'Chia đoạn theo khu vực địa lý và dùng bộ động từ quy hoạch (demolished, converted into, made way for) trên 3D Map LMS.' },
              { w: 5, b: 14, mode: 'Live 2', focus: 'Speaking Core + Listening Part 3 MCQ', topic: 'Chủ đề Environment & Giải đề MCQ Dài', detail: 'Mở rộng vốn từ Environment & Energy bằng Dynamic Mindmap cho Speaking Part 2–3; đọc lướt nhanh câu hỏi MCQ dài Part 3.' },
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Thực chiến 3D Map + Speaking (Chấm 1-1)', topic: 'Urban Transformation & Nature (Combat)', detail: 'Xoay mô hình 3D Map trên LMS & viết bài Task 1 + Thu âm Speaking Part 2–3 Sim + 1 bài Listening Part 3 MCQ.', speaking_part3_questions: [
                'How can urban planners protect green spaces while cities continue to grow?',
                'Should governments or local communities have more influence over city planning?',
                'What long-term effects can urban development have on wildlife?'
              ] },
              { w: 6, b: 16, mode: 'Live 1', focus: 'Writing Core (Task 2) + Reading Summary', topic: 'Advantages Outweigh Disadvantages', detail: 'Cách nhấn mạnh mặt vượt trội để đạt Task Response 6.5+; giải dạng Summary Completion có hộp từ A–H (Reading P3).' },
              { w: 6, b: 17, mode: 'Live 2', focus: 'Speaking Core (Part 2–3)', topic: 'Kỹ thuật Gộp Đề (1 câu chuyện cho 5 Cue Cards)', detail: 'Thiết kế cốt truyện linh hoạt cho nhóm đề People, Experiences & Skills; cách câu giờ tự nhiên khi gặp câu hỏi khó Part 3.' },
              { w: 6, b: 18, mode: 'LMS Lab 6', focus: 'Nộp Writing Task 2 + Speaking (Chấm 1-1)', topic: 'Work-Life & Modern Society (Combat)', detail: 'Viết bài luận Advantages/Disadvantages (270 từ) + Ghi âm Speaking Part 2–3 + 1 bài Reading Summary Drag-and-Drop.', speaking_part3_questions: [
                'How has technology changed the boundary between work and private life?',
                'Should companies prioritize employee wellbeing or productivity when they conflict?',
                'How might remote work change cities and communities in the future?'
              ] },
              { w: 7, b: 19, mode: 'Live 1', focus: 'Writing Core (3D Process Task 1)', topic: 'Mô tả Quy trình Sản xuất & Tự nhiên với 3D Process', detail: 'Tương tác mô hình 3D Process (Biofuel / Manufacturing); nâng cấp câu bằng mệnh đề phân từ (Once extracted, Having been heated).' },
              { w: 7, b: 20, mode: 'Live 2', focus: 'Speaking Core + Listening Part 4', topic: 'Intonation/Chunking & Academic Signposts', detail: 'Luyện ngữ điệu và ngắt cụm đẩy Pronunciation lên 6.5; bắt từ nối chuyển đoạn và biến đổi từ loại trong Listening Part 4.' },
              { w: 7, b: 21, mode: 'LMS Lab 7', focus: 'Thực chiến 3D Process + Speaking + Part 4', topic: 'Science & Production (Combat)', detail: 'Viết bài 3D Process Task 1 (160 từ) + Micro-Dictation Part 4 + Ghi âm Speaking gửi GV chấm trên LMS.', speaking_part3_questions: [
                'Should scientific research prioritize practical applications or the pursuit of knowledge?',
                'Who should be responsible for limiting the environmental impact of production?',
                'Can technological progress and sustainable manufacturing realistically go hand in hand?'
              ] },
              { w: 8, b: 22, mode: 'Live 1', focus: 'Writing Core (Task 2) + Sửa Bài Chuyên Sâu', topic: 'Causes – Problems – Solutions & Two-Part Question', detail: 'Pre-class LMS Briefing: xem trước khung lý thuyết Two-Part Question trên LMS (Mini-check 5 phút / 3 câu đầu giờ). Giờ Live tập trung 100% thực hành gắn chủ thể (Governments, Businesses, Individuals) và workshop sửa bài trực tiếp.' },
              { w: 8, b: 23, mode: 'Live 2', focus: 'Speaking Mock Interview & Listening Flowchart', topic: 'Thực hành phỏng vấn 1-1 ngay trên lớp', detail: 'Phỏng vấn Speaking 3 phần và sửa lỗi ngay sau khi nói; xử lý Flowchart / Table Completion trong Listening Part 2–3.' },
              { w: 8, b: 24, mode: 'LMS Lab 8', focus: 'Kiểm tra Giữa Khóa (Tháng 2)', topic: 'Mid-Course Mock Exam (Target 6.0+)', detail: 'Thi kiểm tra 4 kỹ năng trên LMS; giảng viên trả nhận xét chi tiết từng tiêu chí Writing & Speaking.' }
            ]
          },
          {
            month: 3,
            title: 'Tháng 3 (Tuần 9–12 • Buổi 25–36): Tăng Tốc Thực Chiến 4 Kỹ Năng & Chạm Đích 6.5',
            goal: 'Viết trọn vẹn Task 1 + Task 2 trong 60 phút, trả lời Speaking 14 phút liên tục và đạt 27–30/40 câu đúng ở Reading & Listening.',
            sessions: [
              { w: 9, b: 25, mode: 'Live 1', focus: 'Writing Core (Task 1 Mixed Charts)', topic: 'Biểu đồ kết hợp (Pie + Bar / Line + Table)', detail: 'Công thức xử lý gọn dạng Mixed Charts trong 20 phút (mỗi đoạn Body phân tích 1 biểu đồ + Overview tổng hợp).' },
              { w: 9, b: 26, mode: 'Live 2', focus: 'Speaking Core (Part 3 Speculation)', topic: 'Ngôn ngữ Dự đoán Tương lai & Giả định', detail: 'Ứng dụng cấu trúc dự đoán (is bound to, will likely give rise to) trong Speaking Part 3; luyện tốc độ Listening 1.1x.' },
              { w: 9, b: 27, mode: 'LMS Lab 9', focus: 'Nộp Writing Mixed Charts + Speaking + R/L', topic: 'Luyện đề bấm giờ', detail: 'Viết 1 bài Mixed Charts + Thu âm Speaking Part 2–3 + Làm 1 Full Listening Test (40 câu) trên LMS.' },
              { w: 10, b: 28, mode: 'Live 1', focus: 'Writing Core (Two-Part Questions) + Reading P3', topic: 'Dạng đề 2 câu hỏi riêng biệt & Long MCQ', detail: 'Pre-class LMS Briefing: đọc trước chiến thuật Long MCQ Reading P3 trên LMS (Mini-check 5 phút đầu giờ). Giờ Live tập trung phân bổ 2 đoạn Body cho Two-Part Questions và Reading Fluency Sprint (18 phút) với Matching Sentence Endings.' },
              { w: 10, b: 29, mode: 'Live 2', focus: 'Speaking Full 3-Part Pressure Drill', topic: 'Giữ phong độ suốt 14 phút phỏng vấn', detail: 'Cách tự sửa lỗi khéo léo (Self-correction without losing fluency) khi lỡ nói nhầm thì hoặc quên từ trong phòng thi.' },
              { w: 10, b: 30, mode: 'LMS Lab 10', focus: 'Error Clinic · Buff cuối & Revive Reading/Writing', topic: 'Error Clinic 01: Mổ xẻ lỗi sai hệ thống R/W', detail: 'Rà soát và sửa sâu các lỗi sai lặp lại (Paraphrase, YNNG, Task Response) từ đầu Tháng 3; thực hành Revive nâng Band trước Mini-Boss.' },
              { w: 11, b: 31, mode: 'Live 1', focus: 'Writing 60-Minute Management Clinic', topic: 'Chiến thuật 20 phút Task 1 + 40 phút Task 2', detail: 'Lập dàn ý nhanh trong 4 phút, tận dụng bộ đếm từ tự động trên máy và dành 3 phút cuối rà lỗi chia động từ/mạo từ.' },
              { w: 11, b: 32, mode: 'Live 2', focus: 'Mini-Boss Tốc độ L+R (Mục tiêu 28–30/40)', topic: 'Mini-Boss: Chốt tốc độ Listening & Reading B2+', detail: 'Thi Mini-Boss Listening & Reading bấm giờ chuẩn phòng thi; tối ưu giữ điểm 28–30/40 để gánh điểm Overall 6.5.' },
              { w: 11, b: 33, mode: 'LMS Lab 11', focus: 'Thực chiến 60-Minute Dual Writing', topic: 'Viết liền Task 1 + Task 2 trong 60 phút', detail: 'Làm 1 đề Writing hoàn chỉnh (Task 1 + Task 2) bấm giờ 60 phút trên trình thi máy LMS để giảng viên chấm tổng duyệt.' },
              { w: 12, b: 34, mode: 'Live 1', focus: 'Chữa Bài Tổng Duyệt Trước Thi', topic: '1-1 Writing Feedback & Chiến thuật Thi Máy', detail: 'Chữa chi tiết bài Dual Writing của từng học viên ở Buổi 33; hướng dẫn thao tác Highlight, Note và phím tắt.' },
              { w: 12, b: 35, mode: 'LMS Lab 12', focus: 'Error Clinic · Buff cuối trước Final Boss', topic: 'Error Clinic 02: Tổng duyệt lỗi & Chiến thuật Revive', detail: 'Tổng hợp toàn bộ lỗi hay gặp ở 4 kỹ năng, luyện sửa bài Revive lần cuối và nạp bộ từ vựng/cấu trúc tủ cho Final Boss.' },
              { w: 12, b: 36, mode: 'Live 2', focus: 'Final Boss 4 Kỹ năng & Tổng Kết Khóa 2', topic: 'Final Boss: Chốt đầu ra 6.0–6.5 & Lên Mastery', detail: 'Hoàn thành Final Boss 4 kỹ năng (Mock Exam + Speaking 1-1); tổng kết bảng điểm Overall 6.0–6.5 và định hướng Khóa 3: IELTS Mastery.' }
            ]
          }
        ]
      },
      mastery: {
        badge: 'KHÓA 3 • TRÌNH ĐỘ C1 → ĐẦU RA 6.5 – 7.5+',
        title: 'IELTS Mastery — 3 Tháng (12 Tuần • 36 Buổi)',
        ratioText: 'Tỷ trọng: 50% Mindset for IELTS Level 3 (kỹ thuật, ngôn ngữ C1, sửa tư duy) • 50% Cambridge IELTS 16–20 (sức bền và áp lực thời gian)',
        rlPct: 25,
        wsPct: 75,
        materials: {
          primary: 'Mindset for IELTS Level 3',
          supplementary: 'Cambridge IELTS 16–20 (đề thi tính giờ)',
          guidance: 'Lộ trình 36 buổi đi lần lượt theo 8 Unit của Mindset for IELTS Level 3, đồng thời chọn module Reading/Writing/Listening/Speaking theo mục tiêu buổi. Chủ điểm hoặc kỹ thuật ngoài sách được ghi là phần mở rộng, không gán thành nội dung Mindset, và có sách bổ trợ đề xuất khi cần. Phối hợp khoảng 50% Mindset 3 với 50% Cambridge IELTS 16–20 để rèn sức bền. Trên LMS ưu tiên Exam Skills, nhận diện distractor, paraphrasing và grammar C1; lead-in để trên lớp, gộp phân tích Writing thành annotated sample. Khi chữa Reading/Listening, giải thích cả distractor. Speaking Part 3 cần diễn đạt lại tự nhiên, không học thuộc collocations.'
        },
        months: [
          {
            month: 1,
            title: 'Tháng 1 (Tuần 1–4 • Buổi 1–12): Phá Vỡ Ngưỡng Kẹt 6.0–6.5 ở Writing & Speaking',
            goal: 'Nâng cấp văn phong học thuật C1 (Nominalization, Concession paragraph, Hedging) và đạt độ chính xác 32–35+/40 ở Reading & Listening.',
            sessions: [
              { w: 1, b: 1, mode: 'Live 1', focus: 'Writing 7.0+ Core', topic: 'Tiêu chí Band 7.0+ & Kỹ thuật Nominalization', detail: 'Vì sao dùng nhiều từ khó vẫn kẹt ở 6.0; kỹ thuật Nominalization (danh từ hóa) và Collocations tự nhiên chuẩn C1.' },
              { w: 1, b: 2, mode: 'Live 2', focus: 'Speaking 7.0+ Core', topic: 'Idiomatic Precision & Prosodic Fluency', detail: 'Dùng Idioms/Phrasal Verbs tinh tế đúng ngữ cảnh (tránh học vẹt); kỹ thuật nhấn trọng âm câu và ngắt nhịp Band 7.5.' },
              { w: 1, b: 3, mode: 'LMS Lab 1', focus: 'Chấm Chữa Chuyên Sâu W/S + R/L C1', topic: '1-1 Teacher + AI Review 01', detail: 'Viết Writing Task 2 Essay 01 + Ghi âm Speaking Part 2–3 + Làm 1 đề Listening tốc độ cao (Mục tiêu ≥32/40). AI tiền-chấm theo Rubric Band 7.0–8.0 và GV 8.5+ chốt feedback 1-1 trong 24–48h.' },
              { w: 2, b: 4, mode: 'Live 1', focus: 'Writing 7.0+ Core', topic: 'Đoạn văn Nhượng bộ – Phản biện (Concession)', detail: 'Kỹ thuật viết đoạn phản biện sắc bén (Granted, proponents argue...; Nevertheless, this overlooks...) đạt Task Response 7.5.' },
              { w: 2, b: 5, mode: 'Live 2', focus: 'Speaking 7.0+ Core + Listening Part 3', topic: 'Góc nhìn đa chiều ở Part 3 & Ẩn ý hội thoại', detail: 'Mở rộng câu trả lời Part 3 theo 3 tầng (Cá nhân → Xã hội → Kinh tế); bắt ẩn ý và sự đồng tình có điều kiện ở Listening Part 3.' },
              { w: 2, b: 6, mode: 'LMS Lab 2', focus: 'Chấm Chữa Chuyên Sâu W/S + Reading P3', topic: 'Philosophy, Psychology & Economics', detail: 'Viết Writing Task 2 Essay 02 (có đoạn Concession) + Thu âm Speaking Part 3 + 2 bài Reading Passage 3 trừu tượng.' },
              { w: 3, b: 7, mode: 'Live 1', focus: 'Writing 7.0+ Core (Task 1)', topic: 'Data Synthesis & Cấu trúc lồng số liệu C1', detail: 'Chọn lọc số liệu đắt giá và lồng số liệu mượt mà (respectively, accounting for a mere 14%, triple that of...).' },
              { w: 3, b: 8, mode: 'Live 2', focus: 'Speaking 7.0+ Core', topic: 'Ngôn ngữ Hedging & Xử lý câu hỏi "hóc búa"', detail: 'Kỹ thuật Hedging (tends to be, to a large extent, arguably) và phản xạ trước câu hỏi lạ về Chính sách, Nghệ thuật, AI.' },
              { w: 3, b: 9, mode: 'LMS Lab 3', focus: 'Chấm Chữa Chuyên Sâu W/S + R/L', topic: 'Science, AI & Ethics', detail: 'Viết Task 1 (Complex Multi-Line/Table) + Bốc đề Speaking ngẫu nhiên trên LMS + 1 bài Micro-Dictation Part 4 C1.' },
              { w: 4, b: 10, mode: 'Live 1', focus: 'Writing Rewrite Clinic 01 + Reading 8.0+', topic: 'Sửa trực tiếp bài 6.0 thành 7.5+ trên lớp', detail: 'Giảng viên 8.5 biên tập lại từng câu trong bài viết của học viên ngay trên lớp; giải các câu YNNG/MCQ phân loại 8.0+.' },
              { w: 4, b: 11, mode: 'Live 2', focus: 'Speaking Live Mock 01 & Listening 8.0+', topic: 'Phỏng vấn áp lực & Phá bẫy 10 câu cuối Listening', detail: 'Phỏng vấn Speaking mô phỏng giám khảo ngắt lời; giữ sự tỉnh táo ở 10 câu cuối Listening để đạt 35+/40 (Band 8.0).' },
              { w: 4, b: 12, mode: 'LMS Lab 4', focus: 'Kiểm tra Cuối Tháng 1 (Mastery Benchmark 01)', topic: 'Đánh giá toàn diện 4 kỹ năng', detail: 'Full Reading + Listening + Writing + Speaking chấm chi tiết theo rubric giám khảo trên LMS.' }
            ]
          },
          {
            month: 2,
            title: 'Tháng 2 (Tuần 5–8 • Buổi 13–24): Chinh Phục Đề Khó Nhất & Tối Đa Hóa Grammatical Range',
            goal: 'Ứng dụng tự nhiên Đảo ngữ, Câu chẻ, Mệnh đề phân từ, Từ quy chiếu (Reference/Substitution) và hoàn thành Reading trong 50 phút.',
            sessions: [
              { w: 5, b: 13, mode: 'Live 1', focus: 'Writing 7.0+ Core · Precision & When NOT to use', topic: 'Inversion, Cleft Sentences & Participle Clauses (When NOT to use)', detail: 'Ứng dụng đúng chỗ đảo ngữ (Not only does...), câu chẻ (It is X that...) và mệnh đề phân từ; đặc biệt học "When NOT to use" để tránh nhồi ngữ pháp mất tự nhiên, ưu tiên Precision hơn phô diễn cấu trúc.' },
              { w: 5, b: 14, mode: 'Live 2', focus: 'Speaking 7.0+ Core', topic: 'Advanced Storytelling & Emotional Nuance (Part 2)', detail: 'Lồng ghép câu điều kiện loại 3 (Had it not been for...) và câu chẻ (What struck me most was...) vào Speaking Part 2.' },
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Chấm Chữa Chuyên Sâu W/S + Peer Review', topic: 'Đánh giá chéo theo Rubric 7.0+ & GV chấm trên LMS', detail: 'Viết Writing Task 2 Essay 03 + Peer Review theo Rubric Band 7.0+ (kiểm tra Over-generalization, Hedging, Logical progression, Lexical precision) + AI tiền-chấm & GV chốt 1-1 trong 24–48h + Thu âm Speaking Part 2–3 + Reading 52 phút.' },
              { w: 6, b: 16, mode: 'Live 1', focus: 'Writing 7.0+ Core (Complex 3D Map & Process)', topic: 'Xử lý đề Map/Process phức tạp trong 18 phút', detail: 'Giải quyết đề 3D Map có >8 chi tiết thay đổi và quy trình sản xuất nhiều nhánh rẽ đảm bảo Coherence & Cohesion 7.5.' },
              { w: 6, b: 17, mode: 'Live 2', focus: 'Speaking 7.0+ Core', topic: 'Tranh biện 2 chiều & So sánh khái niệm trừu tượng', detail: 'Tranh biện các chủ đề vĩ mô (Globalization, Law, Economy, Cultural Preservation) với từ vựng C1–C2 tức thì.' },
              { w: 6, b: 18, mode: 'LMS Lab 6', focus: 'Chấm Chữa 3D Map/Process + Speaking + Listening', topic: 'Luyện tốc độ cao', detail: 'Viết 3D Map/Process Advanced (18 phút) + Ghi âm Speaking Part 3 + Làm 1 đề Listening đa giọng (Anh–Úc–Mỹ–Canada).' },
              { w: 7, b: 19, mode: 'Live 1', focus: 'Writing 7.0+ Core', topic: 'Advanced Cohesion (Reference & Substitution)', detail: 'Nối câu mượt bằng từ quy chiếu (this phenomenon, such initiatives, the former/latter) thay vì lạm dụng Firstly/Moreover.' },
              { w: 7, b: 20, mode: 'Live 2', focus: 'Speaking Live Mock 02 + R/L Speed Clinic', topic: 'Phỏng vấn câu hỏi xoáy & Đọc 40 câu trong 50 phút', detail: 'Xử lý câu hỏi Devil’s Advocate ở Part 3; kỹ thuật hoàn thành 40 câu Reading trong 50 phút (dư 10 phút kiểm tra lại).' },
              { w: 7, b: 21, mode: 'LMS Lab 7', focus: 'Chấm Chữa Dual Writing + R/L Sprint', topic: 'Thực chiến áp lực thời gian', detail: 'Timed Writing Task 1 + Task 2 (60 phút) + Timed Reading Sprint (50 phút) trên LMS.' },
              { w: 8, b: 22, mode: 'Live 1', focus: 'Writing Rewrite Clinic 02', topic: 'Chữa trực tiếp bài Dual Writing Buổi 21', detail: 'Phân tích sâu các lỗi làm rơi điểm từ 7.0 xuống 6.5 (mạo từ, Over-generalization, lập luận thiếu cầu nối).' },
              { w: 8, b: 23, mode: 'Live 2', focus: 'Speaking Pronunciation & Lexical Clinic', topic: 'Tinh chỉnh chi tiết nhỏ để bứt từ 6.5 lên 7.5', detail: 'Chữa riêng từng thói quen phát âm, filler words và cách chọn collocations dựa trên bản thu LMS của học viên.' },
              { w: 8, b: 24, mode: 'LMS Lab 8', focus: 'Kiểm tra Giữa Khóa (Tháng 2)', topic: 'Mid-Course Full Mock (Target 7.0)', detail: 'Thi thử 4 kỹ năng chuẩn phòng thi trên LMS kèm bảng nhận xét chi tiết 4 tiêu chí.' }
            ]
          },
          {
            month: 3,
            title: 'Tháng 3 (Tuần 9–12 • Buổi 25–36): Nước Rút Thực Chiến & Đảm Bảo Đầu Ra 7.0–7.5+',
            goal: 'Hoàn thành 3 kỳ Full Mock Exam liên hoàn (2 tiếng 40 phút/kỳ), vá sạch lỗ hổng cá nhân và sẵn sàng 100% cho kỳ thi chính thức.',
            sessions: [
              { w: 9, b: 25, mode: 'Live 1', focus: 'Writing Unseen Prompts Sprint 01', topic: 'Lập dàn ý 3 phút cho đề "lạ / khó"', detail: 'Thực hành giải các đề Writing Task 2 khó (Space Exploration, Art Funding, History, Consumerism) ngay trên lớp.' },
              { w: 9, b: 26, mode: 'Live 2', focus: 'Speaking Forecast & High-Band Topics 01', topic: 'Chinh phục bộ đề khó Quý hiện tại', detail: 'Luyện các đề khó nhất trong bộ Forecast Quý hiện tại với khung từ vựng C1 cá nhân hóa.' },
              { w: 9, b: 27, mode: 'LMS Lab 9', focus: 'Full Mock Sprint 01 (L + R + W)', topic: 'Thi liên hoàn 2 tiếng 40 phút', detail: 'Làm Full Mock Exam 01 (Listening + Reading + Writing) liên tục không nghỉ trên LMS để rèn sức bền phòng thi; SLA trả feedback Writing trong 24h trước buổi Debrief Mock 01.' },
              { w: 10, b: 28, mode: 'Live 1', focus: 'Debrief Mock 01: Writing & Reading', topic: 'Chữa sâu từng câu sai & bài viết Mock 01', detail: 'Biên tập và chấm chữa chi tiết bài Writing Mock 01 của từng học viên; giải đáp các câu bẫy Reading P2–P3.' },
              { w: 10, b: 29, mode: 'Live 2', focus: 'Debrief Mock 01: Speaking 1-1 & Listening', topic: 'Thi Speaking cho Mock 01 & sửa lỗi tại chỗ', detail: 'Phỏng vấn Speaking 14 phút chuẩn giám khảo cho từng học viên và chấm điểm trực tiếp 4 tiêu chí.' },
              { w: 10, b: 30, mode: 'LMS Lab 10', focus: 'Full Mock Sprint 02 (L + R + W)', topic: 'Thi liên hoàn lần 2', detail: 'Làm Full Mock Exam 02 (Listening + Reading + Writing) trên LMS để kiểm chứng sự cải thiện sau Mock 01; SLA trả feedback trong 24h trước buổi Weakness Elimination.' },
              { w: 11, b: 31, mode: 'Live 1', focus: 'Debrief Mock 02 & Weakness Elimination', topic: 'Vá toàn bộ lỗ hổng cá nhân', detail: 'Dựa trên thống kê lịch sử làm bài LMS qua 10 tuần, giảng viên giao bài tập vá lỗ hổng riêng cho từng học viên.' },
              { w: 11, b: 32, mode: 'Live 2', focus: 'Speaking Forecast & High-Band Topics 02', topic: 'Tổng duyệt tâm lý & phản xạ phòng thi Speaking', detail: 'Xử lý tình huống tâm lý trong phòng thi (khi bị giám khảo ngắt câu liên tục hoặc cần xin diễn đạt lại tự nhiên).' },
              { w: 11, b: 33, mode: 'LMS Lab 11', focus: 'Targeted Practice & Flashcard Mastery', topic: 'Ôn tập chọn lọc trước tuần thi tốt nghiệp', detail: 'Hoàn thành bộ đề cá nhân hóa + ôn lại toàn bộ từ vựng/ngữ pháp và lỗi sai đã lưu trên LMS.' },
              { w: 12, b: 34, mode: 'Live 1', focus: 'Pre-Exam Tactical Briefing', topic: 'Chiến thuật ngày thi thật trên máy tại IDP / BC', detail: 'Quy trình 24h trước giờ thi, chiến thuật phân bổ năng lượng qua 3 môn thi máy buổi sáng và Speaking buổi chiều.' },
              { w: 12, b: 35, mode: 'LMS Lab 12', focus: 'Graduation Full Mock Exam (L + R + W)', topic: 'Bài thi tốt nghiệp chính thức trên LMS', detail: 'Thi tốt nghiệp 3 kỹ năng trên giao diện thi máy LMS để chốt điểm đầu ra.', is_boss_fight: true },
              { w: 12, b: 36, mode: 'Live 2', focus: 'Graduation Speaking Exam & Tổng Kết Khóa 3', topic: 'Chốt đầu ra Band 7.0–7.5+ sẵn sàng thi thật', detail: 'Thi Speaking tốt nghiệp 1-1; tổng kết Skill Tree, trả phiếu điểm Overall 4 kỹ năng (L/R 7.5–8.5, W/S 6.5–7.5 → Overall 7.0–7.5+) và chốt chiến thuật ngày thi thật.', is_boss_fight: false }
            ]
          }
        ]
      }
    };
  return SYLLABUS_DATA;
});
