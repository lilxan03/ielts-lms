(function(root,factory){
  const data=factory();
  if(root) root.SYLLABUS_DATA=data;
  if(typeof module!=='undefined'&&module.exports) module.exports=data;
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null,function(){
    const SYLLABUS_DATA = {
      foundation: {
        badge: 'KH?A 1 ? TR?NH ?? B1 ? ??U RA 4.0 ? 5.5',
        title: 'IELTS Foundation ? 3 Th?ng (12 Tu?n ? 36 Bu?i)',
        ratioText: 'T? tr?ng: 70% Reading & Listening ? 30% Writing & Speaking ? Combat bu?i ch? ?? v?i t? v?ng v?a loot',
        rlPct: 70,
        wsPct: 30,
        months: [
          {
            month: 1,
            title: 'Th?ng 1 ? THE CAMP: X?y n?n & ph?n x? c? b?n (Bu?i 1?12)',
            goal: 'M?c ti?u Bloom: Remember & Understand. Ng? c?nh: ??i s?ng c? nh?n. Th?ng 1 cung c?p gi?n gi?o c?u/k?t n?i t?i ?a.',
            sessions: [
              { w: 1, b: 1, mode: 'Live 1', focus: 'Reading + Grammar', topic: 'C?u tr?c c?u & Syntax Chunking', detail: 'Briefing: ??c 5 c?u d?i ch? ?? Daily Life. Crafting: c?t c?m S?V?O, nh?n di?n m?nh ?? ph?. Combat: vi?t l?i 5 c?u ??n th?nh c?u gh?p ??ng ng? ph?p.' },
              { w: 1, b: 2, mode: 'Live 2', focus: 'Listening + Speaking', topic: 'Spelling, Number & Part 1 Form Fill', detail: 'Briefing: nghe h?i tho?i thu? ph?ng v? ??ng k? CLB. Crafting: l?c s? 13/30, ?u?i -s, ch?nh t? t?n ri?ng. Combat: ??ng vai ?i?n form th?ng tin b?n th?n.' },
              { w: 1, b: 3, mode: 'LMS Lab 1', focus: 'Combat Output', topic: 'Education & Daily Life (Combat)', detail: 'Briefing: ?n 10 collocations loot t? bu?i 1?2. Crafting: d?ng khung Direct Answer + Reason. Combat: n?i 6 c?u h?i Speaking Part 1 b?ng because/especiallly.' },
              { w: 2, b: 4, mode: 'Live 1', focus: 'Reading Core', topic: 'Scanning & Note/Table Completion', detail: 'Briefing: b?i ??c 300 t? v? l?ch tr?nh/kh?a h?c. Crafting: g?ch t? kh?a, d? ?o?n t? lo?i. Combat: ho?n th?nh 10 c?u Note/Table NO MORE THAN TWO WORDS.' },
              { w: 2, b: 5, mode: 'Live 2', focus: 'Listening Core', topic: 'Predicting Answers & Self-Correction Traps', detail: 'Briefing: nghe Part 1 c? t? ??i ?. Crafting: ph?n t?ch sorry/I mean/used to/actually. Combat: b?t ??p ?n cu?i sau khi ng??i n?i t? s?a.' },
              { w: 2, b: 6, mode: 'LMS Lab 2', focus: 'Combat Output', topic: 'Work & Leisure (Combat)', detail: 'Briefing: review loot ngh? nghi?p/s? th?ch. Crafting: m? r?ng c?u b?ng When/If/Although. Combat: Speaking Part 1 + ?o?n vi?t 60 t?.' },
              { w: 3, b: 7, mode: 'Live 1', focus: 'Reading Core', topic: 'True / False / Not Given (Passage 1)', detail: 'Briefing: Passage 1 ng?n. Crafting: ph?n bi?t kh?p ngh?a, tr?i ngh?a v? thi?u c?n c?. Combat: l?m 7 c?u TFNG v? g?ch d?ng b?ng ch?ng.' },
              { w: 3, b: 8, mode: 'Live 2', focus: 'Listening Core', topic: 'Places, Accommodation & Number Traps', detail: 'Briefing: nghe thu? nh?/??t kh?ch s?n. Crafting: ph?n bi?t gi?, m? b?u, ng?y th?ng v? ??a ch?. Combat: ?i?n 10 ch? tr?ng ? t?c ?? 1.0x.' },
              { w: 3, b: 9, mode: 'LMS Lab 3', focus: 'Combat Output', topic: 'Housing & Cities (Combat)', detail: 'Briefing: loot 7 t?nh t? m? t? n?i ?. Crafting: so s?nh n?i ? hi?n t?i v? qu? h??ng. Combat: Speaking Hometown/Accommodation + 5 c?u m? t? nh? ?.' },
              { w: 4, b: 10, mode: 'Live 1', focus: 'Reading Core', topic: 'Short Answer Questions & Paraphrasing', detail: 'Briefing: b?i ??c ??i s?ng. Crafting: ??i chi?u c?u h?i v?i b?i ??c b?ng ??ng ngh?a v? ??i t? lo?i. Combat: tr? l?i 8 c?u Short Answer.' },
              { w: 4, b: 11, mode: 'Live 2', focus: 'Listening Core', topic: 'T?ng t?c Listening Part 1', detail: 'Briefing: 2 b?i Listening Part 1 li?n ti?p. Crafting: ph?n t?ch ?m, ch?nh t? v? b?y ? t?ng c?u sai. Combat: shadowing nh? 3 c?u kh? v? ??t m?c ti?u 8?10/10.' },
              { w: 4, b: 12, mode: 'LMS Lab 4', focus: 'Boss Fight', topic: 'BOSS FIGHT: ??nh gi? N?n t?ng', detail: 'Test: Listening Part 1 10 c?u + Reading Passage 1 13 c?u + Speaking Part 1 5 ph?t. Unlock: >=70%; Mastery >=80%. Revive 60?69%: s?a l?i v? l?m l?i ph?n sai.' }
            ]
          },
          {
            month: 2,
            title: 'Th?ng 2 ? THE FRONTIER: K? thu?t trung c?p & ?o?n v?n (Bu?i 13?24)',
            goal: 'M?c ti?u Bloom: Apply. Ng? c?nh x? h?i/c?ng ??ng. Gi?m 50% gi?n gi?o h? tr? so v?i Th?ng 1.',
            sessions: [
              { w: 5, b: 13, mode: 'Live 1', focus: 'Reading + Writing Intro', topic: 'Flowchart/Diagram & ??c bi?u ??', detail: 'Briefing: quy tr?nh + bi?u ?? c?t/???ng. Crafting: th? t?, m?i t?n v? t? t?ng/gi?m. Combat: 1 Diagram + 3 c?u m? t? s? li?u.' },
              { w: 5, b: 14, mode: 'Live 2', focus: 'Listening Core', topic: 'Chi?n thu?t Multiple Choice 1 ??p ?n', detail: 'Briefing: Listening Part 2 + MCQ ng?n. Crafting: lo?i 2 distractor n?a ??ng n?a sai/sai th?. Combat: l?m 8 c?u v? gi?i th?ch t?i sao lo?i.' },
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Combat Output', topic: 'Tourism & Events (Combat)', detail: 'Briefing: loot 8 c?m du l?ch/l? h?i. Crafting: khung Who?Where?What happened?Feeling. Combat: Speaking Part 2 r?t g?n 1?1.5 ph?t.' },
              { w: 6, b: 16, mode: 'Live 1', focus: 'Reading Core', topic: 'Matching Headings c? b?n', detail: 'Briefing: 4 ?o?n 100?120 t?. Crafting: t?m Topic Sentence, g?ch v? d?/s? li?u. Combat: n?i 4?5 ti?u ??, ph?n bi?t Main idea v? Detail.' },
              { w: 6, b: 17, mode: 'Live 2', focus: 'Listening + Speaking', topic: 'Map Labelling & M? t? ??a ?i?m', detail: 'Briefing: Map Listening Part 2. Crafting: n?p 10 gi?i t? ph??ng h??ng. Combat: ?i?n 6 v? tr? v? t? mi?u t? ???ng ?i.' },
              { w: 6, b: 18, mode: 'LMS Lab 6', focus: 'Combat Output', topic: 'Town Planning & Places (Combat)', detail: 'Briefing: ?n v? tr?/c? s? h? t?ng. Crafting: was replaced by/was expanded. Combat: n?i n?i c?ng c?ng + vi?t 4 c?u m? t? Map.' },
              { w: 7, b: 19, mode: 'Live 1', focus: 'Reading + Listening', topic: 'Matching Features & Nghe Ng?t/N?i', detail: 'Briefing: Listening Part 3 v? Reading Matching Names. Crafting: ph?n bi?t gi?ng/? ki?n ??ng ?-ph?n ??i. Combat: ho?n th?nh Matching Features 5?6 c?u.' },
              { w: 7, b: 20, mode: 'Live 2', focus: 'Reading + Writing', topic: 'Matching Information & C?u ph?c', detail: 'Briefing: b?i Reading 4 ?o?n. Crafting: chuy?n c?u ??n th?nh c?u ph?c b?ng Although/Which/Because. Combat: t?m 5 th?ng tin v? vi?t 5 c?u ph?c.' },
              { w: 7, b: 21, mode: 'LMS Lab 7', focus: 'Combat Output', topic: 'Technology & History (Combat)', detail: 'Briefing: loot 8 t? c?ng ngh?/l?ch s?. Crafting: l?p lu?n l?i ?ch ho?c t?c h?i. Combat: n?i ?? c?ng ngh? y?u th?ch + 3 c?u Speaking Part 3.' },
              { w: 8, b: 22, mode: 'Live 1', focus: 'Reading + Writing', topic: 'Summary Completion & Khung ?o?n PEEL', detail: 'Briefing: Summary Completion. Crafting: ph?n t?ch logic PEEL. Combat: vi?t ?o?n Body Paragraph 80?100 t?.' },
              { w: 8, b: 23, mode: 'Live 2', focus: 'Listening Stamina', topic: 'Duy tr? Listening Part 1 ? Part 2', detail: 'Briefing: Full Listening Part 1 + 2 b?m gi?. Crafting: t?n d?ng 30 gi?y chuy?n ?o?n. Combat: ch?a l?i v? ??t m?c ti?u 14?16/20 c?u.' },
              { w: 8, b: 24, mode: 'LMS Lab 8', focus: 'Boss Fight', topic: 'BOSS FIGHT: Mid-Course Assessment', detail: 'Test: Listening P1?P2 20 c?u + Reading P1?P2 26 c?u + ?o?n PEEL + Speaking P1?P2. Ph?i s?a l?i PEEL theo feedback tr??c Th?ng 3. Unlock m?c ti?u t??ng ???ng 4.5?5.0 >=70%.' }
            ]
          },
          {
            month: 3,
            title: 'Th?ng 3 ? THE CITADEL: T?ng t?c & ch?t ??u ra 5.0?5.5 (Bu?i 25?36)',
            goal: 'M?c ti?u Bloom: Analyze. G? b? gi?n gi?o, t?i ?u Reading/Listening v? d?ng khung Writing an to?n.',
            sessions: [
              { w: 9, b: 25, mode: 'Live 1', focus: 'Listening Part 2?3', topic: 'Multiple Choice 2 ??p ?n & chi?n thu?t P2', detail: 'Briefing: d?ng ch?n 2/5 ??p ?n. Crafting: gom nh?m l?a ch?n c?ng tr??ng ngh?a. Combat: ho?n th?nh 3 b?i Pick from a list.' },
              { w: 9, b: 26, mode: 'Live 2', focus: 'Listening Part 4', topic: 'Academic Lecture Note Completion', detail: 'Briefing: b?i gi?ng h?c thu?t ch?m-v?a. Crafting: b?m signposting. Combat: ?i?n 10 ch? tr?ng, m?c ti?u 5?6/10 c?u d?.' },
              { w: 9, b: 27, mode: 'LMS Lab 9', focus: 'Combat Output', topic: 'Nature & Wildlife (Combat)', detail: 'Briefing: loot 8 collocations m?i tr??ng/??ng v?t. Crafting: 2 ? b?o v? m?i tr??ng. Combat: Speaking Part 2 ??ng v?t/c?ng vi?n + ?o?n PEEL.' },
              { w: 10, b: 28, mode: 'Live 1', focus: 'Reading + Writing', topic: 'C?u tr?c Passage 3 & Opinion Essay', detail: 'Briefing: Passage 3 l?m c?u d?. Crafting: khung 4 ?o?n Agree/Disagree. Combat: l?p d?n ?, vi?t M? b?i v? 1 Th?n b?i.' },
              { w: 10, b: 29, mode: 'Live 2', focus: 'Writing Task 1', topic: 'M? t? xu h??ng Task 1 (Line/Bar)', detail: 'Briefing: Line Graph v? Bar Chart. Crafting: c?ng th?c xu h??ng v? Overview 2 c?u. Combat: vi?t b?i Task 1 150 t? trong 25 ph?t.' },
              { w: 10, b: 30, mode: 'LMS Lab 10', focus: 'Combat Output', topic: 'Society & Media (Combat)', detail: 'Briefing: tin ng?n v? m?ng x? h?i. Crafting: gh?p 2 ?o?n PEEL. Combat: vi?t full Opinion Essay kho?ng 250 t? + th?o lu?n Part 3.' },
              { w: 11, b: 31, mode: 'Live 1', focus: 'Reading Sprint', topic: 'Ph?n b? 60 ph?t ??t 20?23/40 Reading', detail: 'Briefing: ?? Full Reading 40 c?u. Crafting: P1 18 ph?t ? P2 22 ph?t ? P3 20 ph?t, ?u ti?n c?u d?. Combat: thi 60 ph?t v? ph?n t?ch theo d?ng b?i.' },
              { w: 11, b: 32, mode: 'Live 2', focus: 'Listening Sprint', topic: 'T?ng t?c gom 23/40 c?u ??ng Listening', detail: 'Briefing: Full Listening 40 c?u. Crafting: m?c ti?u P1 8/10 + P2 6/10 + P3 4/10 + P4 5/10. Combat: thi 30 ph?t v? so?t ch?nh t?/s? nhi?u.' },
              { w: 11, b: 33, mode: 'LMS Lab 11', focus: 'Computer Test', topic: 'Luy?n n?i ?m & giao di?n thi m?y', detail: 'Briefing: m? ph?ng highlight/notes/copy-paste. Crafting: s?a linking sounds ? P1/P4. Combat: mini-test m?y t?nh.' },
              { w: 12, b: 34, mode: 'Live 1', focus: 'Error Analysis', topic: 'R? so?t l?i R/L & gi?i thi?u Map/Process', detail: 'Briefing: t?ng h?p Error Log 3 th?ng. Crafting: nh?n di?n Map/Process c? b?n. Combat: Error Correction Challenge.' },
              { w: 12, b: 35, mode: 'Live 2', focus: 'Mini-Boss', topic: 'MINI-BOSS: Listening + Reading + Writing', detail: 'Test li?n ho?n 3 k? n?ng 2 ti?ng 30 ph?t. GV tr? feedback 1-1 ?? ch?nh chi?n thu?t l?n cu?i.' },
              { w: 12, b: 36, mode: 'LMS Lab 12', focus: 'Final Boss Fight', topic: 'BOSS FIGHT: ??nh gi? ??u ra 5.0?5.5', detail: 'Test: Full Mock 4 k? n?ng chu?n ph?ng thi. Reward: Skill Tree tr??c?sau, ch?ng nh?n ho?n th?nh Tier 1 v? m? kh?a Kh?a B2.' }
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
              { w: 2, b: 6, mode: 'LMS Lab 2', focus: 'Nộp Writing + Speaking (Chấm 1-1) & R/L', topic: 'Education & Technology', detail: 'Viết bài Opinion Essay (260 từ) + Thu âm Speaking Part 2–3 Sim + 1 Passage Reading YNNG & Listening Multi-MCQ.' },
              { w: 3, b: 7, mode: 'Live 1', focus: 'Writing Core (Task 1) + Reading', topic: 'Static Charts & Matching Information', detail: 'Cấu trúc so sánh gấp đôi/chênh lệch lớn cho biểu đồ tĩnh (Pie/Table); chiến thuật làm Matching Information (Reading P2–P3).' },
              { w: 3, b: 8, mode: 'Live 2', focus: 'Speaking Core + Listening Map Nâng Cao', topic: 'Describing Architecture & Complex Maps', detail: 'Từ vựng B2+ chủ đề Urban Planning cho Speaking Part 2–3; chinh phục sơ đồ Map Labelling nhiều khu vực.' },
              { w: 3, b: 9, mode: 'LMS Lab 3', focus: 'Nộp Writing + Speaking (Chấm 1-1) & R/L', topic: 'Cities & Infrastructure', detail: 'Viết 1 bài Table/Pie Chart + Ghi âm Speaking chủ đề Buildings + 1 bài Reading Matching Info & Listening Map Grid.' },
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
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Thực chiến 3D Map + Speaking (Chấm 1-1)', topic: 'Urban Transformation & Nature', detail: 'Xoay mô hình 3D Map trên LMS & viết bài Task 1 + Thu âm Speaking Part 2–3 Sim + 1 bài Listening Part 3 MCQ.' },
              { w: 6, b: 16, mode: 'Live 1', focus: 'Writing Core (Task 2) + Reading Summary', topic: 'Advantages Outweigh Disadvantages', detail: 'Cách nhấn mạnh mặt vượt trội để đạt Task Response 6.5+; giải dạng Summary Completion có hộp từ A–H (Reading P3).' },
              { w: 6, b: 17, mode: 'Live 2', focus: 'Speaking Core (Part 2–3)', topic: 'Kỹ thuật Gộp Đề (1 câu chuyện cho 5 Cue Cards)', detail: 'Thiết kế cốt truyện linh hoạt cho nhóm đề People, Experiences & Skills; cách câu giờ tự nhiên khi gặp câu hỏi khó Part 3.' },
              { w: 6, b: 18, mode: 'LMS Lab 6', focus: 'Nộp Writing Task 2 + Speaking (Chấm 1-1)', topic: 'Work-Life & Modern Society', detail: 'Viết bài luận Advantages/Disadvantages (270 từ) + Ghi âm Speaking Part 2–3 + 1 bài Reading Summary Drag-and-Drop.' },
              { w: 7, b: 19, mode: 'Live 1', focus: 'Writing Core (3D Process Task 1)', topic: 'Mô tả Quy trình Sản xuất & Tự nhiên với 3D Process', detail: 'Tương tác mô hình 3D Process (Biofuel / Manufacturing); nâng cấp câu bằng mệnh đề phân từ (Once extracted, Having been heated).' },
              { w: 7, b: 20, mode: 'Live 2', focus: 'Speaking Core + Listening Part 4', topic: 'Intonation/Chunking & Academic Signposts', detail: 'Luyện ngữ điệu và ngắt cụm đẩy Pronunciation lên 6.5; bắt từ nối chuyển đoạn và biến đổi từ loại trong Listening Part 4.' },
              { w: 7, b: 21, mode: 'LMS Lab 7', focus: 'Thực chiến 3D Process + Speaking + Part 4', topic: 'Science & Production', detail: 'Viết bài 3D Process Task 1 (160 từ) + Micro-Dictation Part 4 + Ghi âm Speaking gửi GV chấm trên LMS.' },
              { w: 8, b: 22, mode: 'Live 1', focus: 'Writing Core (Task 2) + Sửa Bài Chuyên Sâu', topic: 'Causes – Problems – Solutions & Two-Part Question', detail: 'Đề xuất nguyên nhân – giải pháp gắn rõ chủ thể (Governments, Businesses, Individuals) kết hợp xử lý dạng Two-Part Question (câu hỏi 2 vế); workshop sửa bài.' },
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
              { w: 10, b: 28, mode: 'Live 1', focus: 'Writing Core (Two-Part Questions) + Reading P3', topic: 'Dạng đề 2 câu hỏi riêng biệt & Long MCQ', detail: 'Phân bổ 2 đoạn Body cho Two-Part Questions; giải quyết Long Multiple Choice & Matching Sentence Endings (Reading P3).' },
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
        ratioText: 'Tỷ trọng: 75% Writing & Speaking Band 7.0–7.5+ (Tư duy phản biện, Nominalization, Rewrite 1-1) • 25% R/L Band 8.0+ & Full Mock',
        rlPct: 25,
        wsPct: 75,
        months: [
          {
            month: 1,
            title: 'Tháng 1 (Tuần 1–4 • Buổi 1–12): Phá Vỡ Ngưỡng Kẹt 6.0–6.5 ở Writing & Speaking',
            goal: 'Nâng cấp văn phong học thuật C1 (Nominalization, Concession paragraph, Hedging) và đạt độ chính xác 32–35+/40 ở Reading & Listening.',
            sessions: [
              { w: 1, b: 1, mode: 'Live 1', focus: 'Writing 7.0+ Core', topic: 'Tiêu chí Band 7.0+ & Kỹ thuật Nominalization', detail: 'Vì sao dùng nhiều từ khó vẫn kẹt ở 6.0; kỹ thuật Nominalization (danh từ hóa) và Collocations tự nhiên chuẩn C1.' },
              { w: 1, b: 2, mode: 'Live 2', focus: 'Speaking 7.0+ Core', topic: 'Idiomatic Precision & Prosodic Fluency', detail: 'Dùng Idioms/Phrasal Verbs tinh tế đúng ngữ cảnh (tránh học vẹt); kỹ thuật nhấn trọng âm câu và ngắt nhịp Band 7.5.' },
              { w: 1, b: 3, mode: 'LMS Lab 1', focus: 'Chấm Chữa Chuyên Sâu W/S + R/L C1', topic: '1-1 Teacher + AI Review 01', detail: 'Viết Writing Task 2 Essay 01 + Ghi âm Speaking Part 2–3 + Làm 1 đề Listening tốc độ cao (Mục tiêu ≥32/40).' },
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
              { w: 5, b: 15, mode: 'LMS Lab 5', focus: 'Chấm Chữa Chuyên Sâu W/S + Peer Review', topic: 'Đánh giá chéo & GV chấm trên LMS', detail: 'Viết Writing Task 2 Essay 03 + Peer Review + Thu âm Speaking Part 2–3 + Làm 1 đề Reading bấm giờ 52 phút.' },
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
              { w: 9, b: 27, mode: 'LMS Lab 9', focus: 'Full Mock Sprint 01 (L + R + W)', topic: 'Thi liên hoàn 2 tiếng 40 phút', detail: 'Làm Full Mock Exam 01 (Listening + Reading + Writing) liên tục không nghỉ trên LMS để rèn sức bền phòng thi.' },
              { w: 10, b: 28, mode: 'Live 1', focus: 'Debrief Mock 01: Writing & Reading', topic: 'Chữa sâu từng câu sai & bài viết Mock 01', detail: 'Biên tập và chấm chữa chi tiết bài Writing Mock 01 của từng học viên; giải đáp các câu bẫy Reading P2–P3.' },
              { w: 10, b: 29, mode: 'Live 2', focus: 'Debrief Mock 01: Speaking 1-1 & Listening', topic: 'Thi Speaking cho Mock 01 & sửa lỗi tại chỗ', detail: 'Phỏng vấn Speaking 14 phút chuẩn giám khảo cho từng học viên và chấm điểm trực tiếp 4 tiêu chí.' },
              { w: 10, b: 30, mode: 'LMS Lab 10', focus: 'Full Mock Sprint 02 (L + R + W)', topic: 'Thi liên hoàn lần 2', detail: 'Làm Full Mock Exam 02 (Listening + Reading + Writing) trên LMS để kiểm chứng sự cải thiện sau Mock 01.' },
              { w: 11, b: 31, mode: 'Live 1', focus: 'Debrief Mock 02 & Weakness Elimination', topic: 'Vá toàn bộ lỗ hổng cá nhân', detail: 'Dựa trên thống kê lịch sử làm bài LMS qua 10 tuần, giảng viên giao bài tập vá lỗ hổng riêng cho từng học viên.' },
              { w: 11, b: 32, mode: 'Live 2', focus: 'Speaking Forecast & High-Band Topics 02', topic: 'Tổng duyệt tâm lý & phản xạ phòng thi Speaking', detail: 'Xử lý tình huống tâm lý trong phòng thi (khi bị giám khảo ngắt câu liên tục hoặc cần xin diễn đạt lại tự nhiên).' },
              { w: 11, b: 33, mode: 'LMS Lab 11', focus: 'Targeted Practice & Flashcard Mastery', topic: 'Ôn tập chọn lọc trước tuần thi tốt nghiệp', detail: 'Hoàn thành bộ đề cá nhân hóa + ôn lại toàn bộ từ vựng/ngữ pháp và lỗi sai đã lưu trên LMS.' },
              { w: 12, b: 34, mode: 'Live 1', focus: 'Pre-Exam Tactical Briefing', topic: 'Chiến thuật ngày thi thật trên máy tại IDP / BC', detail: 'Quy trình 24h trước giờ thi, chiến thuật phân bổ năng lượng qua 3 môn thi máy buổi sáng và Speaking buổi chiều.' },
              { w: 12, b: 35, mode: 'LMS Lab 12', focus: 'Graduation Full Mock Exam (L + R + W)', topic: 'Bài thi tốt nghiệp chính thức trên LMS', detail: 'Thi tốt nghiệp 3 kỹ năng trên giao diện thi máy LMS để chốt điểm đầu ra.' },
              { w: 12, b: 36, mode: 'Live 2', focus: 'Graduation Speaking Exam & Tổng Kết Khóa 3', topic: 'Chốt đầu ra Band 7.0–7.5+ sẵn sàng thi thật', detail: 'Thi Speaking tốt nghiệp 1-1; trả phiếu điểm Overall 4 kỹ năng (L/R 7.5–8.5, W/S 6.5–7.5 → Overall 7.0–7.5+).' }
            ]
          }
        ]
      }
    };
  return SYLLABUS_DATA;
});
