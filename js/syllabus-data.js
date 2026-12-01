(function(root,factory){
  const data=factory();
  if(root) root.SYLLABUS_DATA=data;
  if(typeof module!=='undefined'&&module.exports) module.exports=data;
})(typeof window!=='undefined'?window:typeof globalThis!=='undefined'?globalThis:null,function(){
    const SYLLABUS_DATA = {
  "foundation": {
    "badge": "KHÓA 1 • TRÌNH ĐỘ B1 → ĐẦU RA 4.0 – 5.5",
    "title": "IELTS Foundation — 3 Tháng (12 Tuần • 36 Buổi)",
    "ratioText": "Tỷ trọng: 70% Reading & Listening • 30% Writing & Speaking • Bám sát 10 Unit Complete IELTS Bands 4–5",
    "rlPct": 70,
    "wsPct": 30,
    "materials": {
      "primary": "Complete IELTS Bands 4–5",
      "supplementary": "Cambridge IELTS 7–9 (đề thi tính giờ)",
      "guidance": "Lộ trình 36 buổi đi lần lượt theo 10 Unit của Complete IELTS Bands 4–5; mỗi buổi gắn task/kỹ năng và trang trong Unit tương ứng. Chủ điểm hoặc kỹ thuật ngoài sách (như Syntax Chunking, PEEL Bridge, Full Mock) được ghi là phần mở rộng và có sách bổ trợ đề xuất."
    },
    "months": [
      {
        "month": 1,
        "title": "Tháng 1 — THE CAMP: Units 1–4 Complete IELTS 4–5 (Buổi 1–12)",
        "goal": "Mục tiêu Bloom: Remember & Understand. Bám sát Units 1–4 (Great places to be, People’s lives, Getting from A to B, It was all new once) + bổ trợ Syntax.",
        "sessions": [
          {
            "w": 1,
            "b": 1,
            "mode": "Live 1",
            "focus": "Reading + Grammar (Mở rộng Syntax)",
            "topic": "Cấu trúc câu & Syntax Chunking (Ngoài sách)",
            "topic_tag": "Daily Life",
            "learning_outcome": "Viết lại 5 câu đơn thành câu ghép đúng ngữ pháp bằng Although, Because, However và Which.",
            "detail": "Briefing: đọc 5 câu dài chủ đề Daily Life. Crafting: cắt cụm S–V–O, nhận diện mệnh đề phụ (Complete IELTS 4–5 không có bài Syntax riêng → dùng bổ trợ Grammar for IELTS). Combat: viết lại 5 câu đơn thành câu ghép.",
            "crafting": {
              "steps": [
                {
                  "title": "Bước 1: Cắt cụm S–V–O",
                  "body": "Tìm Chủ ngữ (S) và Động từ chính (V) trong 5 câu ở Stage 1; tách riêng các cụm mở đầu Despite..., Although..., After...."
                },
                {
                  "title": "Bước 2: Soi bẫy T/F/NG",
                  "body": "So sánh từ khóa câu hỏi với bài đọc: khớp nghĩa = TRUE, trái nghĩa = FALSE, không có căn cứ = NOT GIVEN."
                }
              ],
              "paraphrase_pairs": [
                {
                  "original": "hectic schedule",
                  "paraphrase": "busy schedule"
                },
                {
                  "original": "commute to work",
                  "paraphrase": "travel to work"
                },
                {
                  "original": "big cities",
                  "paraphrase": "urban areas"
                },
                {
                  "original": "skips morning exercise",
                  "paraphrase": "tries to set aside 30 minutes to exercise",
                  "relation_vi": "Trái nghĩa"
                }
              ],
              "tone_note": "Văn phong tự nhiên, đời thường (Daily Life). Tập trung nối hai vế câu bằng Although, Despite, Because và Which."
            },
            "combat": {
              "skill": "writing",
              "task": "sentence_building",
              "min_words": 60,
              "min_loot_used": 3,
              "instructions_vi": "Viết một đoạn ngắn (60–80 từ) mô tả một ngày bận rộn của bạn. Dùng ít nhất 3 cụm Loot và 2 từ nối câu ghép/phức (Although, Because, However, Which).",
              "prompt": "Describe your typical busy day at school or work. How do you relax after a long day? Use at least 3 Loot phrases and 2 linking words such as “Although”, “Because”, or “Which”."
            }
          },
          {
            "w": 1,
            "b": 2,
            "mode": "Live 2",
            "focus": "Listening + Speaking",
            "topic": "Unit 1: Great places to be · Form Completion & Speaking P1",
            "topic_tag": "Great places to be",
            "detail": "Complete IELTS 4–5 Unit 1 (tr. 8–16): Listening Booking a holiday apartment (Form completion) + Speaking Part 1 trả lời thông tin cá nhân & sở thích."
          },
          {
            "w": 1,
            "b": 3,
            "mode": "LMS Lab 1",
            "focus": "Combat Output",
            "topic": "Unit 1: Great places to be · Living & Pie/Bar Charts (Combat)",
            "topic_tag": "City & Living",
            "detail": "Complete IELTS 4–5 Unit 1 (tr. 14–16): ôn collocations mô tả thành phố/nơi ở, thực hành Speaking Part 1 (because/especially) & Writing Task 1 mô tả Pie/Bar chart."
          },
          {
            "w": 2,
            "b": 4,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 1: Great places to be · Table & Note Completion",
            "topic_tag": "Great places to be",
            "detail": "Complete IELTS 4–5 Unit 1 (tr. 8–12): Reading “The world’s friendliest city” & “The happiest country in the world” — luyện Table & Note completion."
          },
          {
            "w": 2,
            "b": 5,
            "mode": "Live 2",
            "focus": "Listening Core",
            "topic": "Unit 2: People’s lives · Predicting Answers & Note Completion",
            "topic_tag": "People's lives",
            "detail": "Complete IELTS 4–5 Unit 2 (tr. 17–25): Listening “Finding a travelling companion” — dự đoán loại từ, nghe tín hiệu đổi ý và điền Note completion."
          },
          {
            "w": 2,
            "b": 6,
            "mode": "LMS Lab 2",
            "focus": "Combat Output",
            "topic": "Unit 2: People’s lives · Past Simple & Speaking P1 (Combat)",
            "topic_tag": "People's lives",
            "detail": "Complete IELTS 4–5 Unit 2 (tr. 20–25): luyện Past Simple, sửa lỗi sai trực tiếp và mở rộng câu Speaking Part 1 bằng because và so."
          },
          {
            "w": 3,
            "b": 7,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 2: People’s lives · Flow-chart, Short Answer & TFNG",
            "topic_tag": "People's lives",
            "detail": "Complete IELTS 4–5 Unit 2 (tr. 18–21): Reading “Freya Stark” (Flow-chart, Short answer) & “Mau Piailug” (True/False/Not Given)."
          },
          {
            "w": 3,
            "b": 8,
            "mode": "Live 2",
            "focus": "Writing Task 2 + Vocab",
            "topic": "Unit 2: People’s lives · Task 2 Adv/Disadv & Linkers",
            "topic_tag": "People's lives",
            "detail": "Complete IELTS 4–5 Unit 2 (tr. 23–25): Writing Task 2 Advantages & Disadvantages — phân tích đề, lập dàn ý và dùng linkers (also, and, but, however)."
          },
          {
            "w": 3,
            "b": 9,
            "mode": "LMS Lab 3",
            "focus": "Combat Output",
            "topic": "Unit 3: Getting from A to B · Transport & Travel (Combat)",
            "topic_tag": "Getting from A to B",
            "detail": "Complete IELTS 4–5 Unit 3 (tr. 28–36): Speaking Part 2 cấu trúc bài nói về phương tiện/chuyến đi, dùng discourse markers & comparisons."
          },
          {
            "w": 4,
            "b": 10,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 3: Getting from A to B · Diagram & Matching Headings",
            "topic_tag": "Getting from A to B",
            "detail": "Complete IELTS 4–5 Unit 3 (tr. 28–32): Reading “The electric revolution” (Labelling a diagram) & “Traffic jams – no end in sight” (Matching headings)."
          },
          {
            "w": 4,
            "b": 11,
            "mode": "Live 2",
            "focus": "Listening Core",
            "topic": "Unit 3: Getting from A to B · Ship Diagram & MCQ",
            "topic_tag": "Getting from A to B",
            "detail": "Complete IELTS 4–5 Unit 3 (tr. 32–34): Listening “A ship’s information announcement” — Diagram labelling, Multiple choice & bắt paraphrase."
          },
          {
            "w": 4,
            "b": 12,
            "mode": "LMS Lab 4",
            "focus": "Boss Fight",
            "topic": "BOSS FIGHT: Đánh giá Nền tảng (Units 1–4)",
            "topic_tag": "Mock Exam",
            "learning_outcome": "Hoàn thành Listening Part 1 (10 câu), Reading Passage 1 (13 câu) và Speaking Part 1 (5 phút).",
            "detail": "Test tổng hợp Units 1–4 + Cambridge IELTS bấm giờ: Listening P1 10 câu + Reading P1 13 câu + Speaking P1 5 phút. Unlock: ≥70%; Mastery: ≥80%."
          }
        ]
      },
      {
        "month": 2,
        "title": "Tháng 2 — THE FRONTIER: Units 4–7 Complete IELTS 4–5 (Buổi 13–24)",
        "goal": "Mục tiêu Bloom: Apply. Bám sát Units 4–7 (It was all new once, Animal world, Being human, Literacy skills) + cầu nối đoạn PEEL.",
        "sessions": [
          {
            "w": 5,
            "b": 13,
            "mode": "Live 1",
            "focus": "Reading + Writing",
            "topic": "Unit 4: It was all new once · Task 2 Agree/Disagree & Present Perfect",
            "topic_tag": "It was all new once",
            "detail": "Complete IELTS 4–5 Unit 4 (tr. 37–45): Reading “Air conditioning” / “Rubik’s Cube” (MCQ, Summary) & Writing Task 2 To what extent do you agree or disagree."
          },
          {
            "w": 5,
            "b": 14,
            "mode": "Live 2",
            "focus": "Listening Core",
            "topic": "Unit 4: It was all new once · Exhibition Sentence Fill & Pick from List",
            "topic_tag": "It was all new once",
            "detail": "Complete IELTS 4–5 Unit 4 (tr. 40–42): Listening “At an exhibition” — Sentence completion & Pick from a list; luyện Chunking khi nói."
          },
          {
            "w": 5,
            "b": 15,
            "mode": "LMS Lab 5",
            "focus": "Combat Output",
            "topic": "Unit 4: It was all new once · Inventions & Technology (Combat)",
            "topic_tag": "It was all new once",
            "detail": "Complete IELTS 4–5 Unit 4 (tr. 42–45): Speaking Part 2 ghi chú 1 phút và nói trọn 2 phút về phát minh/thiết bị."
          },
          {
            "w": 6,
            "b": 16,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 5: Animal world · Sentence Completion & Pick from List",
            "topic_tag": "Animal world",
            "detail": "Complete IELTS 4–5 Unit 5 (tr. 48–56): Reading “The life of the European bee-eater” & “Humpback whale breaks migration record”."
          },
          {
            "w": 6,
            "b": 17,
            "mode": "Live 2",
            "focus": "Listening + Speaking",
            "topic": "Unit 5: Animal world · Zoo Map Labelling & Table Completion",
            "topic_tag": "Animal world",
            "detail": "Complete IELTS 4–5 Unit 5 (tr. 51–53): Listening “Information about a zoo” — Table completion & Labelling a map or plan."
          },
          {
            "w": 6,
            "b": 18,
            "mode": "LMS Lab 6",
            "focus": "Combat Output",
            "topic": "Unit 5: Animal world · Wildlife & Comparing Two Charts (Combat)",
            "topic_tag": "Animal world",
            "detail": "Complete IELTS 4–5 Unit 5 (tr. 53–56): Speaking Part 1–2 Paraphrasing & Writing Task 1 Summarising two charts."
          },
          {
            "w": 7,
            "b": 19,
            "mode": "Live 1",
            "focus": "Reading + Listening",
            "topic": "Unit 6: Being human · Listening Matching & Pick from List",
            "topic_tag": "Being human",
            "detail": "Complete IELTS 4–5 Unit 6 (tr. 57–65): Listening “Successful people” (Matching & Pick from list) + Reading “Making a change” (Y/N/NG)."
          },
          {
            "w": 7,
            "b": 20,
            "mode": "Live 2",
            "focus": "Reading + Writing",
            "topic": "Unit 6: Being human · Summary with Box & Conditionals",
            "topic_tag": "Being human",
            "detail": "Complete IELTS 4–5 Unit 6 (tr. 58–62): Reading “Reducing errors in memory” (Summary with a box) & Zero/First Conditionals."
          },
          {
            "w": 7,
            "b": 21,
            "mode": "LMS Lab 7",
            "focus": "Combat Output",
            "topic": "Unit 6: Being human · Speaking Part 3 & Opinion (Combat)",
            "topic_tag": "Being human",
            "detail": "Complete IELTS 4–5 Unit 6 (tr. 61–65): phân biệt Speaking Part 1 vs Part 3, khái quát hóa câu trả lời (Generalising)."
          },
          {
            "w": 8,
            "b": 22,
            "mode": "Live 1",
            "focus": "Writing + PEEL Bridge",
            "topic": "Unit 6: Being human · Task 2 Single Question & Khung PEEL",
            "topic_tag": "Being human",
            "learning_outcome": "Viết một đoạn PEEL 80–100 từ về thói quen/hành vi con người, có Point, Explain, Example, Link.",
            "detail": "Complete IELTS 4–5 Unit 6 (tr. 63–65): Writing Task 2 Answering a single question + mở rộng khung đoạn PEEL 80–100 từ."
          },
          {
            "w": 8,
            "b": 23,
            "mode": "Live 2",
            "focus": "Listening Stamina",
            "topic": "Unit 7: Literacy skills · Online Course Form & MCQ",
            "topic_tag": "Literacy skills",
            "detail": "Complete IELTS 4–5 Unit 7 (tr. 68–76): Listening “Applying for an online course” (Form completion & Multiple choice) + giữ nhịp Part 1–2."
          },
          {
            "w": 8,
            "b": 24,
            "mode": "LMS Lab 8",
            "focus": "Boss Fight",
            "topic": "BOSS FIGHT: Mid-Course Assessment (Units 5–7)",
            "topic_tag": "Mock Exam",
            "learning_outcome": "Hoàn thành Listening P1–P2, Reading P1–P2, một đoạn PEEL và Speaking P1–P2.",
            "detail": "Test: Listening P1–P2 20 câu + Reading P1–P2 26 câu + đoạn PEEL + Speaking P1–P2. Học viên phải sửa PEEL theo feedback trước khi qua Tháng 3. Unlock mục tiêu >=70%."
          }
        ]
      },
      {
        "month": 3,
        "title": "Tháng 3 — THE CITADEL: Units 7–10 Complete IELTS 4–5 & Đầu ra 5.5 (Buổi 25–36)",
        "goal": "Mục tiêu Bloom: Analyze. Hoàn tất Units 7–10 (Literacy skills, Tourist attractions, Every drop counts, Building design) + Practice Test.",
        "sessions": [
          {
            "w": 9,
            "b": 25,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 7: Literacy skills · Speed Reading (Matching Info & Table)",
            "topic_tag": "Literacy skills",
            "detail": "Complete IELTS 4–5 Unit 7 (tr. 68–71): Reading “Speed reading” — Matching information & Table completion; luyện định hướng Speaking P2–P3."
          },
          {
            "w": 9,
            "b": 26,
            "mode": "Live 2",
            "focus": "Writing Task 1",
            "topic": "Unit 7: Literacy skills · Describing Trends & Graph Prepositions",
            "topic_tag": "Literacy skills",
            "detail": "Complete IELTS 4–5 Unit 7 (tr. 73–76): Writing Task 1 Describing trends — verb/noun phrases, chọn thì đúng và viết Overview."
          },
          {
            "w": 9,
            "b": 27,
            "mode": "LMS Lab 9",
            "focus": "Combat Output",
            "topic": "Unit 8: Tourist attractions · Tourism & PEEL 2-Paragraph (Combat)",
            "topic_tag": "Tourist attractions",
            "learning_outcome": "Nói 1–2 phút về du lịch/địa danh và viết ghép 2 đoạn thân bài PEEL (140–160 từ).",
            "detail": "Complete IELTS 4–5 Unit 8 (tr. 77–85): Speaking Part 1–2 dùng fact/opinion adjectives + viết ghép 2 đoạn thân bài PEEL (140–160 từ) làm bước đệm trước Full Essay."
          },
          {
            "w": 10,
            "b": 28,
            "mode": "Live 1",
            "focus": "Reading Core",
            "topic": "Unit 8: Tourist attractions · Summary & Matching Features",
            "topic_tag": "Tourist attractions",
            "detail": "Complete IELTS 4–5 Unit 8 (tr. 78–81): Reading “Here today, gone tomorrow” (Summary & Matching features) + Listening Science Museum."
          },
          {
            "w": 10,
            "b": 29,
            "mode": "Live 2",
            "focus": "Writing Task 2",
            "topic": "Unit 8: Tourist attractions · Two-Part Questions & Relative Clauses",
            "topic_tag": "Tourist attractions",
            "detail": "Complete IELTS 4–5 Unit 8 (tr. 83–85): Writing Task 2 Answering two questions + Relative pronouns (who, which, that, where)."
          },
          {
            "w": 10,
            "b": 30,
            "mode": "LMS Lab 10",
            "focus": "Combat Output",
            "topic": "Unit 9: Every drop counts · Water & Environment Essay (Combat)",
            "topic_tag": "Every drop counts",
            "learning_outcome": "Viết Opinion/Process Essay ~250 từ về nước và môi trường, dùng dẫn chứng và ý kiến cân bằng.",
            "detail": "Complete IELTS 4–5 Unit 9 (tr. 88–96): Speaking Part 2–3 chọn chủ đề nước/môi trường + viết bài luận khoảng 250 từ."
          },
          {
            "w": 11,
            "b": 31,
            "mode": "Live 1",
            "focus": "Reading + Writing T1",
            "topic": "Unit 9: Every drop counts · Matching Headings & Diagram Process",
            "topic_tag": "Every drop counts",
            "detail": "Complete IELTS 4–5 Unit 9 (tr. 88–95): Reading “The burden of thirst” (Matching headings) & Writing Task 1 Summarising a diagram (The passive, sequencers)."
          },
          {
            "w": 11,
            "b": 32,
            "mode": "Live 2",
            "focus": "Listening Core",
            "topic": "Unit 9: Every drop counts · Desalination Matching & Flow-chart",
            "topic_tag": "Every drop counts",
            "detail": "Complete IELTS 4–5 Unit 9 (tr. 91–93): Listening “Preparation for a talk on desalination” — Matching & Flow-chart completion."
          },
          {
            "w": 11,
            "b": 33,
            "mode": "LMS Lab 11",
            "focus": "Computer Test",
            "topic": "Luyện nối âm & giao diện thi máy (Mở rộng)",
            "topic_tag": "Pronunciation",
            "detail": "Briefing: mô phỏng highlight, notes, copy và paste. Crafting: sửa linking sounds ở P1 và P4 (bổ trợ English Pronunciation in Use). Combat: mini-test trên máy."
          },
          {
            "w": 12,
            "b": 34,
            "mode": "Live 1",
            "focus": "Mini-Boss",
            "topic": "MINI-BOSS: Unit 10 Building design & Timed Practice",
            "topic_tag": "Building design",
            "detail": "Complete IELTS 4–5 Unit 10 (tr. 97–105): Reading “The Pompidou Centre” + Listening Samoan house + Writing Task 2 Opposing views. GV trả feedback 1-1."
          },
          {
            "w": 12,
            "b": 35,
            "mode": "Live 2",
            "focus": "Error Clinic",
            "topic": "Error Clinic: R/L, Map/Process & Mini-Boss Remediation",
            "topic_tag": "Mock Exam",
            "detail": "Briefing: rà feedback Mini-Boss và phân loại lỗi. Crafting: luyện tập đích điểm R/L, Map/Process (bổ trợ Cambridge IELTS). Combat: sửa lỗi ưu tiên trước Final Boss."
          },
          {
            "w": 12,
            "b": 36,
            "mode": "LMS Lab 12",
            "focus": "Final Boss Fight",
            "topic": "BOSS FIGHT: Đánh giá đầu ra 5.0–5.5",
            "topic_tag": "Mock Exam",
            "learning_outcome": "Hoàn thành đánh giá cuối khóa 4 kỹ năng và xác định mục tiêu band tiếp theo.",
            "detail": "Test: Full IELTS Practice Test (Complete IELTS 4–5 tr. 142 + Cambridge IELTS). Reward: Skill Tree trước–sau và mở khóa Khóa B2."
          }
        ]
      }
    ]
  },
  "intensive": {
    "badge": "KHÓA 2 • TRÌNH ĐỘ B2 → ĐẦU RA 5.5 – 6.5",
    "title": "IELTS Intensive — 3 Tháng (12 Tuần • 36 Buổi)",
    "ratioText": "Tỷ trọng: 65% Writing & Speaking Part 2–3 • 35% Reading & Listening • Bám sát 8 Unit Complete IELTS Bands 5–6.5",
    "rlPct": 35,
    "wsPct": 65,
    "materials": {
      "primary": "Complete IELTS Bands 5–6.5",
      "supplementary": "Cambridge IELTS 10–15 (đề thi tính giờ)",
      "guidance": "Lộ trình 36 buổi đi lần lượt theo 8 Unit của Complete IELTS Bands 5–6.5; các dạng bài ngoài sách (Task 1 3D Map, Causes–Solutions, Mixed Charts, Full Mock) được đánh dấu mở rộng kèm sách đề xuất."
    },
    "months": [
      {
        "month": 1,
        "title": "Tháng 1 (Tuần 1–4 • Buổi 1–12): Units 1–3 Complete IELTS 5–6.5 (Buổi 1–12)",
        "goal": "Bám sát Unit 1 (Starting somewhere new), Unit 2 (It’s good for you!) và Unit 3 (Getting the message across) chuẩn hóa Task 1–2 & phá bẫy R/L.",
        "sessions": [
          {
            "w": 1,
            "b": 1,
            "mode": "Live 1",
            "focus": "Writing Core (Task 1) + Reading",
            "topic": "Unit 1: Starting somewhere new · Graphs/Charts & Culture Shock",
            "topic_tag": "Starting somewhere new",
            "detail": "Complete IELTS 5–6.5 Unit 1 (tr. 8–16): Reading “Culture and culture shock” (T/F/NG, Table) + Writing Task 1 Introduction to graphs & selecting key info."
          },
          {
            "w": 1,
            "b": 2,
            "mode": "Live 2",
            "focus": "Speaking Core (Part 1) + Listening",
            "topic": "Unit 1: Starting somewhere new · Social Club Listening & P1",
            "topic_tag": "Starting somewhere new",
            "detail": "Complete IELTS 5–6.5 Unit 1 (tr. 10–13): Listening S1 “Joining an international social club” (Form, MCQ) + Speaking P1 giving reasons and extra details."
          },
          {
            "w": 1,
            "b": 3,
            "mode": "LMS Lab 1",
            "focus": "Nộp Writing + Speaking (Chấm 1-1) & R/L",
            "topic": "Unit 1: Starting somewhere new · Grading Review 01",
            "topic_tag": "Starting somewhere new",
            "detail": "Viết 1 bài Task 1 Dynamic Line/Bar (160 từ) + Ghi âm Speaking P1 + 1 bài Listening Distractor Analysis trên LMS."
          },
          {
            "w": 2,
            "b": 4,
            "mode": "Live 1",
            "focus": "Writing Core (Task 2) + Reading",
            "topic": "Unit 1: Starting somewhere new · Task 1 Planning & Accuracy",
            "topic_tag": "Starting somewhere new",
            "detail": "Complete IELTS 5–6.5 Unit 1 (tr. 14–16): hoàn thiện Planning an answer & prepositions/tenses; rà lỗi sai phổ biến của học viên B2."
          },
          {
            "w": 2,
            "b": 5,
            "mode": "Live 2",
            "focus": "Speaking Core (Part 2–3) + Listening",
            "topic": "Unit 1: Starting somewhere new · Sentence Stress & Fluency",
            "topic_tag": "Starting somewhere new",
            "detail": "Complete IELTS 5–6.5 Unit 1: Sentence stress 1 (nhấn từ trả lời trọng tâm) + công thức A-R-E-C cho Speaking Part 3."
          },
          {
            "w": 2,
            "b": 6,
            "mode": "LMS Lab 2",
            "focus": "Nộp Writing + Speaking (Chấm 1-1) & R/L",
            "topic": "Unit 2: It’s good for you! · Organic Food & Health (Combat)",
            "topic_tag": "Health & Food",
            "detail": "Complete IELTS 5–6.5 Unit 2 (tr. 17–25): Reading “Organic food: why?” (Matching headings) + viết bài luận sức khỏe + Speaking P2."
          },
          {
            "w": 3,
            "b": 7,
            "mode": "Live 1",
            "focus": "Writing Core (Task 2) + Reading",
            "topic": "Unit 2: It’s good for you! · Two-Question Essay & Headings",
            "topic_tag": "Health & Food",
            "detail": "Complete IELTS 5–6.5 Unit 2 (tr. 23–25): Writing Task 2 A task with two questions — phân tích đề, brainstorm và chia 2 đoạn Body."
          },
          {
            "w": 3,
            "b": 8,
            "mode": "Live 2",
            "focus": "Speaking Core + Listening Map",
            "topic": "Unit 2: It’s good for you! · Welcome Talk Map & Speaking P2",
            "topic_tag": "Health & Food",
            "detail": "Complete IELTS 5–6.5 Unit 2 (tr. 19–22): Listening S2 “A welcome talk” (MCQ, Labelling a map or plan) + Speaking P2 Introducing points."
          },
          {
            "w": 3,
            "b": 9,
            "mode": "LMS Lab 3",
            "focus": "Nộp Writing + Speaking (Chấm 1-1) & R/L",
            "topic": "Unit 2: It’s good for you! · Food & Lifestyle (Combat)",
            "topic_tag": "Health & Food",
            "detail": "Complete IELTS 5–6.5 Unit 2: viết 1 bài Task 2 Two-question + Ghi âm Speaking P2 + Listening Map Grid."
          },
          {
            "w": 4,
            "b": 10,
            "mode": "Live 1",
            "focus": "Writing Core (Task 2) + Sửa Bài",
            "topic": "Unit 3: Getting the message across · Discuss Both Views & Opinion",
            "topic_tag": "Communication",
            "detail": "Complete IELTS 5–6.5 Unit 3 (tr. 28–36): thảo luận hai quan điểm (Discuss Both Views) + chữa lỗi Coherence & Cohesion của lớp."
          },
          {
            "w": 4,
            "b": 11,
            "mode": "Live 2",
            "focus": "Speaking Core + Listening Part 3",
            "topic": "Unit 3: Getting the message across · Student Tutorial & YNNG",
            "topic_tag": "Communication",
            "detail": "Complete IELTS 5–6.5 Unit 3 (tr. 28–33): Reading “Why don’t babies talk like adults?” (Y/N/NG, Summary) + Listening S3 “A student tutorial”."
          },
          {
            "w": 4,
            "b": 12,
            "mode": "LMS Lab 4",
            "focus": "Kiểm tra Cuối Tháng 1 (Progress Test 01)",
            "topic": "Unit 3: Getting the message across · Đánh giá mốc 5.5–6.0",
            "topic_tag": "Communication",
            "detail": "1 đề Reading + Listening + Writing Task 1 Trends (Unit 3 tr. 34–36) + Speaking P2–P3 chấm chi tiết theo 4 tiêu chí."
          }
        ]
      },
      {
        "month": 2,
        "title": "Tháng 2 (Tuần 5–8 • Buổi 13–24): Units 3–6 Complete IELTS 5–6.5 + 3D Map/Causes (Buổi 13–24)",
        "goal": "Bám sát Units 4–6 (New media, The world in our hands, Making money) và bổ sung các dạng bài không có trong sách (3D Map, Causes–Solutions).",
        "sessions": [
          {
            "w": 5,
            "b": 13,
            "mode": "Live 1",
            "focus": "Writing Core (3D Map Task 1 · Mở rộng)",
            "topic": "So sánh Bản đồ Before & After trên mô hình 3D (Ngoài sách)",
            "topic_tag": "Urban Map",
            "detail": "Complete IELTS 5–6.5 không có bài Task 1 Map → dùng bổ trợ IELTS Advantage: Writing Skills. Chia đoạn theo khu vực & dùng động từ quy hoạch trên 3D Map LMS."
          },
          {
            "w": 5,
            "b": 14,
            "mode": "Live 2",
            "focus": "Speaking Core + Listening Part 3 MCQ",
            "topic": "Unit 3: Getting the message across · Discourse Markers & MCQ",
            "topic_tag": "Communication",
            "detail": "Complete IELTS 5–6.5 Unit 3 (tr. 32–34): Speaking P2 Using discourse markers + Listening S3 Pick from list & Matching."
          },
          {
            "w": 5,
            "b": 15,
            "mode": "LMS Lab 5",
            "focus": "Thực chiến Media + Speaking (Chấm 1-1)",
            "topic": "Unit 4: New media · Internet & Journalism (Combat)",
            "topic_tag": "New media",
            "detail": "Complete IELTS 5–6.5 Unit 4 (tr. 37–45): Listening S4 Journalism + Speaking P2–P3 chủ đề New Media trên LMS.",
            "speaking_part3_questions": [
              "How has digital journalism changed the way people verify information?",
              "Should governments regulate social media platforms more strictly?",
              "What long-term effects can online media have on young readers?"
            ]
          },
          {
            "w": 6,
            "b": 16,
            "mode": "Live 1",
            "focus": "Writing Core (Task 2) + Reading",
            "topic": "Unit 4: New media · Agree/Disagree & WWW Reading",
            "topic_tag": "New media",
            "detail": "Complete IELTS 5–6.5 Unit 4 (tr. 38–45): Reading “The World Wide Web from its origins” (T/F/NG, Note, Short answer) + Writing Task 2 Agree/Disagree."
          },
          {
            "w": 6,
            "b": 17,
            "mode": "Live 2",
            "focus": "Speaking Core (Part 2–3)",
            "topic": "Unit 4: New media · Cue Card Grouping & Chunking",
            "topic_tag": "New media",
            "detail": "Complete IELTS 5–6.5 Unit 4 (tr. 41–43): Speaking P2–P3 Preparing notes, Giving reasons/examples & Chunking pronunciation."
          },
          {
            "w": 6,
            "b": 18,
            "mode": "LMS Lab 6",
            "focus": "Nộp Writing Task 2 + Speaking (Chấm 1-1)",
            "topic": "Unit 4: New media · Advantages/Disadvantages Essay (Combat)",
            "topic_tag": "New media",
            "detail": "Complete IELTS 5–6.5 Unit 4/6: viết bài luận Advantages/Disadvantages (270 từ) + Ghi âm Speaking Part 2–3.",
            "speaking_part3_questions": [
              "How has technology changed the boundary between work and private life?",
              "Should companies prioritize employee wellbeing or productivity when they conflict?",
              "How might remote work change cities and communities in the future?"
            ]
          },
          {
            "w": 7,
            "b": 19,
            "mode": "Live 1",
            "focus": "Writing Core (3D Process Task 1)",
            "topic": "Unit 5: The world in our hands · Summarising a Diagram/Process",
            "topic_tag": "Environment & Solar",
            "detail": "Complete IELTS 5–6.5 Unit 5 (tr. 54–56): Writing Task 1 Summarising a diagram & sequencers, kết hợp mô hình 3D Process trên LMS."
          },
          {
            "w": 7,
            "b": 20,
            "mode": "Live 2",
            "focus": "Speaking Core + Listening",
            "topic": "Unit 5: The world in our hands · Eco-holiday & Solar Energy",
            "topic_tag": "Environment & Solar",
            "detail": "Complete IELTS 5–6.5 Unit 5 (tr. 48–53): Reading “Out of Africa: solar energy from the Sahara” + Listening S1 “Booking an eco-holiday”."
          },
          {
            "w": 7,
            "b": 21,
            "mode": "LMS Lab 7",
            "focus": "Thực chiến Process + Speaking + Listening",
            "topic": "Unit 5: The world in our hands · Environment & Energy (Combat)",
            "topic_tag": "Environment & Solar",
            "detail": "Complete IELTS 5–6.5 Unit 5: viết bài Task 1 Diagram/Process (160 từ) + Listening Note/Table + Ghi âm Speaking P2–P3.",
            "speaking_part3_questions": [
              "Should scientific research prioritize practical applications or pure knowledge?",
              "Who should be responsible for limiting the environmental impact of energy production?",
              "Can technological progress and sustainable manufacturing realistically go hand in hand?"
            ]
          },
          {
            "w": 8,
            "b": 22,
            "mode": "Live 1",
            "focus": "Writing Core (Task 2 · Mở rộng)",
            "topic": "Causes – Problems – Solutions & Two-Part Question (Ngoài sách)",
            "topic_tag": "Environment & Society",
            "detail": "Pre-class LMS Briefing: xem trước khung Causes–Solutions & Two-Part Question trên LMS (Mini-check 5 phút / 3 câu đầu giờ). Do Complete IELTS 5–6.5 không dạy riêng Causes–Solutions, dùng bổ trợ Improve Your Skills: Writing for IELTS 4.5–6.0."
          },
          {
            "w": 8,
            "b": 23,
            "mode": "Live 2",
            "focus": "Speaking Mock & Listening",
            "topic": "Unit 5: The world in our hands · Speaking P2–P3 & Flowchart",
            "topic_tag": "Environment & Solar",
            "detail": "Complete IELTS 5–6.5 Unit 5: phỏng vấn Speaking 1-1 trên lớp + xử lý Summary/Matching features."
          },
          {
            "w": 8,
            "b": 24,
            "mode": "LMS Lab 8",
            "focus": "Kiểm tra Giữa Khóa (Tháng 2)",
            "topic": "Unit 6: Making money, spending money · Mid-Course Mock (6.0+)",
            "topic_tag": "Finance & Shopping",
            "detail": "Complete IELTS 5–6.5 Unit 6 (tr. 57–65) + Cambridge IELTS bấm giờ: thi kiểm tra 4 kỹ năng; GV trả nhận xét chi tiết từng tiêu chí."
          }
        ]
      },
      {
        "month": 3,
        "title": "Tháng 3 (Tuần 9–12 • Buổi 25–36): Units 6–8 Complete IELTS 5–6.5 & Đích 6.5",
        "goal": "Hoàn tất Unit 6 (Making money), Unit 7 (Relationships), Unit 8 (Fashion and design) + Practice Test & bổ trợ Mixed Charts.",
        "sessions": [
          {
            "w": 9,
            "b": 25,
            "mode": "Live 1",
            "focus": "Writing Core (Mixed Charts · Mở rộng)",
            "topic": "Biểu đồ kết hợp Pie + Bar / Line + Table (Ngoài sách)",
            "topic_tag": "Finance & Data",
            "detail": "Complete IELTS 5–6.5 không có bài Mixed Charts riêng → dùng bổ trợ IELTS Advantage: Writing Skills. Công thức xử lý gọn trong 20 phút."
          },
          {
            "w": 9,
            "b": 26,
            "mode": "Live 2",
            "focus": "Speaking Core + Listening",
            "topic": "Unit 6: Making money, spending money · The Way the Brain Buys",
            "topic_tag": "Finance & Shopping",
            "detail": "Complete IELTS 5–6.5 Unit 6 (tr. 57–63): Reading “The way the brain buys” + Listening Flow-chart/Diagram + Speaking P2–P3."
          },
          {
            "w": 9,
            "b": 27,
            "mode": "LMS Lab 9",
            "focus": "Nộp Writing + Speaking + R/L",
            "topic": "Unit 6: Making money, spending money · Finance & Adv/Disadv (Combat)",
            "topic_tag": "Finance & Shopping",
            "detail": "Complete IELTS 5–6.5 Unit 6 (tr. 64–65): viết Task 2 Advantages/Disadvantages + Thu âm Speaking + Full Listening Test."
          },
          {
            "w": 10,
            "b": 28,
            "mode": "Live 1",
            "focus": "Writing Core + Reading P2",
            "topic": "Unit 7: Relationships · The Truth About Lying & Two-Part",
            "topic_tag": "Relationships",
            "detail": "Pre-class LMS Briefing: đọc trước chiến thuật Reading P2–P3 trên LMS (Mini-check 5 phút đầu giờ). Complete IELTS 5–6.5 Unit 7 (tr. 68–76): Reading “The truth about lying” + Writing Task 1 Similarities & differences."
          },
          {
            "w": 10,
            "b": 29,
            "mode": "Live 2",
            "focus": "Speaking Full 3-Part Drill",
            "topic": "Unit 7: Relationships · Self-Correction & Comparisons",
            "topic_tag": "Relationships",
            "detail": "Complete IELTS 5–6.5 Unit 7 (tr. 71–73): Speaking P1–P3 sử dụng openers, paraphrasing và self-correction tự nhiên."
          },
          {
            "w": 10,
            "b": 30,
            "mode": "LMS Lab 10",
            "focus": "Error Clinic · Buff cuối & Revive R/W",
            "topic": "Unit 7: Relationships · Error Clinic 01 (R/W)",
            "topic_tag": "Relationships",
            "detail": "Complete IELTS 5–6.5 Unit 7: Listening S3 Student discussion + rà soát lỗi lặp lại (Paraphrase, YNNG, Task Response) và Revive."
          },
          {
            "w": 11,
            "b": 31,
            "mode": "Live 1",
            "focus": "Writing 60-Min Clinic",
            "topic": "Unit 7: Relationships · Task 1 + Task 2 Management (60 phút)",
            "topic_tag": "Relationships",
            "detail": "Complete IELTS 5–6.5 Unit 7/8: chiến thuật 20 phút Task 1 (Comparing charts) + 40 phút Task 2 (Two opinions)."
          },
          {
            "w": 11,
            "b": 32,
            "mode": "Live 2",
            "focus": "Mini-Boss Tốc độ L+R (28–30/40)",
            "topic": "Unit 7–8 · Mini-Boss: Chốt tốc độ Listening & Reading B2+",
            "topic_tag": "Mock Exam",
            "detail": "Thi Mini-Boss Listening & Reading bấm giờ chuẩn phòng thi (Cambridge IELTS 10–15) để giữ điểm 28–30/40 gánh Overall 6.5."
          },
          {
            "w": 11,
            "b": 33,
            "mode": "LMS Lab 11",
            "focus": "Thực chiến 60-Min Dual Writing",
            "topic": "Unit 8: Fashion and design · Discuss Two Opinions (60 phút)",
            "topic_tag": "Fashion & Design",
            "detail": "Complete IELTS 5–6.5 Unit 8 (tr. 77–85): viết liền Task 1 + Task 2 Discussing two opinions (60 phút) trên trình thi máy LMS."
          },
          {
            "w": 12,
            "b": 34,
            "mode": "Live 1",
            "focus": "Chữa Bài Tổng Duyệt",
            "topic": "Unit 8: Fashion and design · Restoring a Dress & 1-1 Feedback",
            "topic_tag": "Fashion & Design",
            "detail": "Complete IELTS 5–6.5 Unit 8 (tr. 78–83): Reading “Restoring a dress” + Listening S4 “Japanese stitching” + chữa bài Dual Writing Buổi 33."
          },
          {
            "w": 12,
            "b": 35,
            "mode": "LMS Lab 12",
            "focus": "Error Clinic · Buff cuối trước Final Boss",
            "topic": "Unit 8: Fashion and design · Error Clinic 02 & Revive",
            "topic_tag": "Fashion & Design",
            "detail": "Complete IELTS 5–6.5 Review Units 7–8 (tr. 86–87): tổng hợp lỗi 4 kỹ năng và nạp cấu trúc tủ cho Final Boss."
          },
          {
            "w": 12,
            "b": 36,
            "mode": "Live 2",
            "focus": "Final Boss 4 Kỹ năng & Tổng Kết Khóa 2",
            "topic": "Unit 8 · Final Boss: Practice Test & Chốt đầu ra 6.0–6.5",
            "topic_tag": "Mock Exam",
            "detail": "Hoàn thành Final Boss 4 kỹ năng (Complete IELTS 5–6.5 Practice Test tr. 116 + Cambridge IELTS); tổng kết bảng điểm 6.0–6.5 và lên Khóa Mastery."
          }
        ]
      }
    ]
  },
  "mastery": {
    "badge": "KHÓA 3 • TRÌNH ĐỘ C1 → ĐẦU RA 6.5 – 7.5+",
    "title": "IELTS Mastery — 3 Tháng (12 Tuần • 36 Buổi)",
    "ratioText": "Tỷ trọng: 50% Mindset for IELTS Level 3 (8 Units C1) • 50% Cambridge IELTS 16–20 (sức bền & áp lực thời gian)",
    "rlPct": 25,
    "wsPct": 75,
    "materials": {
      "primary": "Mindset for IELTS Level 3",
      "supplementary": "Cambridge IELTS 16–20 (đề thi tính giờ)",
      "guidance": "Lộ trình 36 buổi đi lần lượt theo 8 Unit của Mindset for IELTS Level 3 (Urban & Rural Life, Health, Art & Architecture, Finance & Business, History, Science & Tech, TV/News, Culture). Các buổi Grammar Precision, 3D Map nâng cao và Full Mock được gắn sách bổ trợ."
    },
    "months": [
      {
        "month": 1,
        "title": "Tháng 1 (Tuần 1–4 • Buổi 1–12): Units 1–3 Mindset for IELTS 3 (Buổi 1–12)",
        "goal": "Bám sát Unit 1 (Urban & Rural Life), Unit 2 (Health) và Unit 3 (Art & Architecture) ở chuẩn C1 Band 7.0+.",
        "sessions": [
          {
            "w": 1,
            "b": 1,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core",
            "topic": "Unit 1: Urban and Rural Life · Writing TR & CC 7.5",
            "topic_tag": "Urban and Rural Life",
            "detail": "Mindset 3 Unit 1 Writing (tr. 14–18): phân tích Urban vs Rural Life, phát triển mạch lập luận sắc bén (Task Response & Cohesion 7.5)."
          },
          {
            "w": 1,
            "b": 2,
            "mode": "Live 2",
            "focus": "Speaking 7.0+ Core",
            "topic": "Unit 1: Urban and Rural Life · Speaking P2–P3 Idiomatic Lexical",
            "topic_tag": "Urban and Rural Life",
            "detail": "Mindset 3 Unit 1 Speaking (tr. 25–29): dùng từ vựng C1 tự nhiên về đời sống đô thị/nông thôn, tránh nhồi idioms gượng ép."
          },
          {
            "w": 1,
            "b": 3,
            "mode": "LMS Lab 1",
            "focus": "Chấm Chữa W/S + R/L",
            "topic": "Unit 1: Urban and Rural Life · Reading & Essay 01 (24–48h SLA)",
            "topic_tag": "Urban and Rural Life",
            "detail": "Mindset 3 Unit 1 Reading (tr. 8–13) + viết Essay 01 (AI tiền-chấm & GV trả feedback 1-1 trong 24–48h) + Thu âm Speaking P1–P3."
          },
          {
            "w": 2,
            "b": 4,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core",
            "topic": "Unit 1: Urban and Rural Life · Hedging & Lexical Precision",
            "topic_tag": "Urban and Rural Life",
            "detail": "Mindset 3 Unit 1 Writing: tránh Over-generalization bằng Hedging (tend to, is arguably) và danh từ hóa học thuật."
          },
          {
            "w": 2,
            "b": 5,
            "mode": "Live 2",
            "focus": "Reading & Listening 7.5+",
            "topic": "Unit 1: Urban and Rural Life · Listening Distractors (tr. 19–24)",
            "topic_tag": "Urban and Rural Life",
            "detail": "Mindset 3 Unit 1 Listening (tr. 19–24): nhận diện bẫy paraphrase và thái độ người nói trong hội thoại/bài giảng."
          },
          {
            "w": 2,
            "b": 6,
            "mode": "LMS Lab 2",
            "focus": "Chấm Chữa W/S + R/L",
            "topic": "Unit 2: Health · Reading & Essay 02 (Combat)",
            "topic_tag": "Health",
            "detail": "Mindset 3 Unit 2 Reading (tr. 30–37) + Writing (tr. 38–41) về Health & Lifestyle + Thu âm Speaking P2–P3."
          },
          {
            "w": 3,
            "b": 7,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core",
            "topic": "Unit 2: Health · Academic Writing & Data Precision",
            "topic_tag": "Health",
            "detail": "Mindset 3 Unit 2 Writing (tr. 38–41): diễn đạt số liệu và lập luận chính sách y tế công cộng ở mức Band 7.0–7.5."
          },
          {
            "w": 3,
            "b": 8,
            "mode": "Live 2",
            "focus": "Speaking Live Mock 01",
            "topic": "Unit 2: Health · Developing Part 3 Answers (tr. 47–51)",
            "topic_tag": "Health",
            "detail": "Mindset 3 Unit 2 Speaking (tr. 47–51): mở rộng câu trả lời Part 3 ra quy mô xã hội/giả định, bỏ thói quen trả lời cá nhân."
          },
          {
            "w": 3,
            "b": 9,
            "mode": "LMS Lab 3",
            "focus": "Chấm Chữa Dual Writing + L",
            "topic": "Unit 2: Health · Listening & Dual Writing 01",
            "topic_tag": "Health",
            "detail": "Mindset 3 Unit 2 Listening (tr. 42–46) + viết liền Task 1 + Task 2 (60 phút) trên LMS."
          },
          {
            "w": 4,
            "b": 10,
            "mode": "Live 1",
            "focus": "Reading 7.5+ Clinic",
            "topic": "Unit 3: Art and Architecture · Reading Inference & Tone (tr. 52–58)",
            "topic_tag": "Art and Architecture",
            "detail": "Mindset 3 Unit 3 Reading (tr. 52–58): giải quyết các câu Matching Features & Inference khó về nghệ thuật và kiến trúc."
          },
          {
            "w": 4,
            "b": 11,
            "mode": "Live 2",
            "focus": "Listening 7.5+ Clinic",
            "topic": "Unit 3: Art and Architecture · Listening P3–P4 & Cambridge Sprint",
            "topic_tag": "Art and Architecture",
            "detail": "Mindset 3 Unit 3 Listening (tr. 65–68) + bấm giờ Cambridge IELTS 16–18."
          },
          {
            "w": 4,
            "b": 12,
            "mode": "LMS Lab 4",
            "focus": "Kiểm tra Cuối Tháng 1 (Benchmark 01)",
            "topic": "Unit 3: Art and Architecture · Benchmark Test 01 (Target 6.5–7.0)",
            "topic_tag": "Art and Architecture",
            "detail": "Thi kiểm tra 4 kỹ năng trên LMS (Mindset 3 Unit 3 + Cambridge IELTS) kèm bảng phân tích điểm chi tiết từng tiêu chí."
          }
        ]
      },
      {
        "month": 2,
        "title": "Tháng 2 (Tuần 5–8 • Buổi 13–24): Units 3–6 Mindset for IELTS 3 (Buổi 13–24)",
        "goal": "Bám sát Unit 3–6 (Art & Architecture, Finance & Business, History, Science & Tech) + bổ trợ Grammar C1 & 3D Map nâng cao.",
        "sessions": [
          {
            "w": 5,
            "b": 13,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core (Grammar C1 · Mở rộng)",
            "topic": "Unit 3: Art and Architecture · Inversion & Participle Clauses (Ngoài sách)",
            "topic_tag": "Art and Architecture",
            "detail": "Mindset 3 không dạy hệ thống ngữ pháp C1 riêng → dùng bổ trợ Advanced Grammar in Use (Martin Hewings): luyện Inversion, Participle clauses và “When NOT to use”."
          },
          {
            "w": 5,
            "b": 14,
            "mode": "Live 2",
            "focus": "Speaking 7.0+ Core",
            "topic": "Unit 3: Art and Architecture · Conditionals & Cleft Sentences (tr. 69–72)",
            "topic_tag": "Art and Architecture",
            "detail": "Mindset 3 Unit 3 Speaking (tr. 69–72): lồng ghép câu điều kiện loại 3 (Had it not been for...) và câu chẻ tự nhiên."
          },
          {
            "w": 5,
            "b": 15,
            "mode": "LMS Lab 5",
            "focus": "Chấm Chữa W/S + Peer Review",
            "topic": "Unit 4: Finance and Business · Essay 03 + Peer Review (24–48h SLA)",
            "topic_tag": "Finance and Business",
            "detail": "Mindset 3 Unit 4 Writing (tr. 79–83) + Peer Review theo Rubric Band 7.0+ (Over-generalization, Hedging, Logical progression, Lexical precision) + AI tiền-chấm & GV chốt 1-1 trong 24–48h."
          },
          {
            "w": 6,
            "b": 16,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core (3D Map/Process · Mở rộng)",
            "topic": "Unit 4: Finance & Business · Complex 3D Map & Process (Ngoài sách)",
            "topic_tag": "Finance and Business",
            "detail": "Mindset 3 ít bài 3D Map nhiều nhánh → dùng bổ trợ Academic Writing Practice for IELTS (Sam McCarter): giải quyết 3D Map >8 chi tiết & quy trình đa nhánh đạt CC 7.5."
          },
          {
            "w": 6,
            "b": 17,
            "mode": "Live 2",
            "focus": "Speaking 7.0+ Core",
            "topic": "Unit 4: Finance and Business · Macro Economy Debate (tr. 88–92)",
            "topic_tag": "Finance and Business",
            "detail": "Mindset 3 Unit 4 Speaking (tr. 88–92): tranh biện các chủ đề tài chính, kinh tế và tiêu dùng với từ vựng C1–C2."
          },
          {
            "w": 6,
            "b": 18,
            "mode": "LMS Lab 6",
            "focus": "Chấm Chữa 3D Map/Process + S + L",
            "topic": "Unit 4: Finance and Business · Reading & Listening (tr. 73–78, 84–87)",
            "topic_tag": "Finance and Business",
            "detail": "Mindset 3 Unit 4 Reading & Listening + viết 3D Map/Process Advanced (18 phút) + ghi âm Speaking Part 3."
          },
          {
            "w": 7,
            "b": 19,
            "mode": "Live 1",
            "focus": "Writing 7.0+ Core",
            "topic": "Unit 5: History · Referencing & Cohesion (tr. 100–104)",
            "topic_tag": "History",
            "detail": "Mindset 3 Unit 5 Writing (tr. 100–104): nối câu mượt bằng từ quy chiếu (this phenomenon, such initiatives, the former/latter) thay vì lạm dụng Firstly/Moreover."
          },
          {
            "w": 7,
            "b": 20,
            "mode": "Live 2",
            "focus": "Speaking Mock 02 + R/L Speed",
            "topic": "Unit 5: History · Devil’s Advocate & Reading 50-Min (tr. 93–99, 110–113)",
            "topic_tag": "History",
            "detail": "Mindset 3 Unit 5 Reading & Speaking: xử lý câu hỏi phản biện Part 3 và hoàn thành 40 câu Reading trong 50 phút."
          },
          {
            "w": 7,
            "b": 21,
            "mode": "LMS Lab 7",
            "focus": "Chấm Chữa Dual Writing + R/L",
            "topic": "Unit 5: History · Listening & Timed Dual Writing (tr. 105–109)",
            "topic_tag": "History",
            "detail": "Mindset 3 Unit 5 Listening (tr. 105–109) + Timed Writing Task 1 + Task 2 (60 phút) + Timed Reading Sprint."
          },
          {
            "w": 8,
            "b": 22,
            "mode": "Live 1",
            "focus": "Writing Rewrite Clinic 02",
            "topic": "Unit 5: History · Rewrite Clinic (Lỗi rơi từ 7.0 xuống 6.5)",
            "topic_tag": "History",
            "detail": "Phân tích sâu các lỗi làm rơi điểm từ 7.0 xuống 6.5 (mạo từ, Over-generalization, thiếu cầu nối) từ bài Unit 5."
          },
          {
            "w": 8,
            "b": 23,
            "mode": "Live 2",
            "focus": "Speaking Pronunciation & Lexical",
            "topic": "Unit 5: History · Pronunciation & Collocation Clinic",
            "topic_tag": "History",
            "detail": "Chữa riêng từng thói quen phát âm, filler words và cách chọn collocations dựa trên bản thu LMS của học viên."
          },
          {
            "w": 8,
            "b": 24,
            "mode": "LMS Lab 8",
            "focus": "Kiểm tra Giữa Khóa (Tháng 2)",
            "topic": "Unit 6: Science and Technology · Mid-Course Exam (Target 7.0)",
            "topic_tag": "Science and Technology",
            "detail": "Mindset 3 Unit 6 (tr. 114–138) + Cambridge IELTS bấm giờ: thi thử 4 kỹ năng chuẩn phòng thi kèm bảng nhận xét 4 tiêu chí."
          }
        ]
      },
      {
        "month": 3,
        "title": "Tháng 3 (Tuần 9–12 • Buổi 25–36): Units 6–8 Mindset 3 & Nước Rút Đích 7.0–7.5+",
        "goal": "Hoàn tất Unit 6–8 (Science & Technology, TV/News/Current Affairs, Culture) + 50% Full Mock Cambridge IELTS 16–20.",
        "sessions": [
          {
            "w": 9,
            "b": 25,
            "mode": "Live 1",
            "focus": "Writing Unseen Prompts Sprint 01",
            "topic": "Unit 6: Science and Technology · Hard Prompts (tr. 122–126)",
            "topic_tag": "Science and Technology",
            "detail": "Mindset 3 Unit 6 Writing (tr. 122–126): giải các đề Task 2 khó về Khoa học, Công nghệ & AI ngay trên lớp."
          },
          {
            "w": 9,
            "b": 26,
            "mode": "Live 2",
            "focus": "Speaking Forecast & High-Band",
            "topic": "Unit 6: Science and Technology · Speaking P2–P3 (tr. 133–138)",
            "topic_tag": "Science and Technology",
            "detail": "Mindset 3 Unit 6 Speaking (tr. 133–138) + luyện đề Forecast Quý hiện tại với khung từ vựng C1 cá nhân hóa."
          },
          {
            "w": 9,
            "b": 27,
            "mode": "LMS Lab 9",
            "focus": "Full Mock Sprint 01 (L+R+W)",
            "topic": "Unit 6: Science and Technology · Full Mock 01 (24h SLA)",
            "topic_tag": "Science and Technology",
            "detail": "Mindset 3 Unit 6 Reading/Listening (tr. 114–121, 127–132) + Full Mock Exam 01 (Cambridge IELTS 16–18) trên LMS; SLA trả feedback Writing trong 24h."
          },
          {
            "w": 10,
            "b": 28,
            "mode": "Live 1",
            "focus": "Debrief Mock 01: W & R",
            "topic": "Unit 7: Television, News and Current Affairs · Debrief W/R",
            "topic_tag": "Television, News and Current Affairs",
            "detail": "Mindset 3 Unit 7 Reading/Writing (tr. 139–149) + biên tập và chấm chữa chi tiết bài Writing Mock 01."
          },
          {
            "w": 10,
            "b": 29,
            "mode": "Live 2",
            "focus": "Debrief Mock 01: S & L",
            "topic": "Unit 7: Television, News and Current Affairs · Speaking 1-1 & Listening",
            "topic_tag": "Television, News and Current Affairs",
            "detail": "Mindset 3 Unit 7 Listening/Speaking (tr. 150–159) + phỏng vấn Speaking 14 phút chuẩn giám khảo cho từng học viên."
          },
          {
            "w": 10,
            "b": 30,
            "mode": "LMS Lab 10",
            "focus": "Full Mock Sprint 02 (L+R+W)",
            "topic": "Unit 7: Television, News and Current Affairs · Full Mock 02 (24h SLA)",
            "topic_tag": "Television, News and Current Affairs",
            "detail": "Làm Full Mock Exam 02 (Cambridge IELTS 16–18) trên LMS để kiểm chứng sự cải thiện sau Mock 01; SLA trả feedback trong 24h."
          },
          {
            "w": 11,
            "b": 31,
            "mode": "Live 1",
            "focus": "Debrief Mock 02 & Weakness",
            "topic": "Unit 7: Television, News and Current Affairs · Weakness Elimination",
            "topic_tag": "Television, News and Current Affairs",
            "detail": "Dựa trên thống kê lịch sử LMS qua 10 tuần, giảng viên giao bài tập vá lỗ hổng riêng cho từng học viên."
          },
          {
            "w": 11,
            "b": 32,
            "mode": "Live 2",
            "focus": "Speaking Forecast & High-Band",
            "topic": "Unit 7: Television, News and Current Affairs · Pressure Handling",
            "topic_tag": "Television, News and Current Affairs",
            "detail": "Xử lý tình huống tâm lý trong phòng thi (khi bị giám khảo ngắt câu liên tục hoặc cần xin diễn đạt lại tự nhiên)."
          },
          {
            "w": 11,
            "b": 33,
            "mode": "LMS Lab 11",
            "focus": "Targeted Practice & Flashcard",
            "topic": "Unit 8: Culture · Reading & Writing C1 (tr. 160–172)",
            "topic_tag": "Culture",
            "detail": "Mindset 3 Unit 8 Reading & Writing (tr. 160–172) + ôn lại toàn bộ từ vựng/ngữ pháp và lỗi sai đã lưu trên LMS."
          },
          {
            "w": 12,
            "b": 34,
            "mode": "Live 1",
            "focus": "Pre-Exam Tactical Briefing",
            "topic": "Unit 8: Culture · Listening & Pre-Exam Briefing (tr. 173–177)",
            "topic_tag": "Culture",
            "detail": "Mindset 3 Unit 8 Listening (tr. 173–177) + quy trình 24h trước giờ thi và chiến thuật phân bổ năng lượng."
          },
          {
            "w": 12,
            "b": 35,
            "is_boss_fight": true,
            "mode": "LMS Lab 12",
            "focus": "Graduation Full Mock (L + R + W)",
            "topic": "Unit 8: Culture · Graduation Full Mock Exam (L+R+W)",
            "topic_tag": "Culture",
            "detail": "Thi tốt nghiệp 3 kỹ năng (Cambridge IELTS 18 / Mindset 3 Unit 8) trên giao diện thi máy LMS để chốt điểm đầu ra."
          },
          {
            "w": 12,
            "b": 36,
            "is_boss_fight": false,
            "mode": "Live 2",
            "focus": "Graduation Speaking Exam & Tổng Kết Khóa 3",
            "topic": "Unit 8: Culture · Graduation Speaking Exam & Tổng Kết (tr. 178–183)",
            "topic_tag": "Culture",
            "detail": "Mindset 3 Unit 8 Speaking (tr. 178–183) + thi Speaking tốt nghiệp 1-1; tổng kết Skill Tree và chốt điểm Overall 7.0–7.5+."
          }
        ]
      }
    ]
  }
};
    return SYLLABUS_DATA;
});
