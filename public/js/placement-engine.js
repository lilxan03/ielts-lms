/**
 * Duolingo-style Computerized Adaptive Testing (CAT) Placement Engine
 * Routes students accurately into B1 (Foundation), B2 (Intensive), or C1 (Mastery)
 * using a Rasch/Elo difficulty-adaptive theta model across 4 diagnostic domains.
 */
(function (root, factory) {
  const api = factory();
  if (root) root.PlacementEngine = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null, function () {
  const DOMAINS = Object.freeze(['reading', 'grammar', 'vocab', 'precision']);
  const DOMAIN_LABELS_VI = Object.freeze({
    reading: 'Đọc hiểu & Suy luận',
    grammar: 'Ngữ pháp & Cấu trúc câu',
    vocab: 'Từ vựng học thuật',
    precision: 'Nhận diện lỗi & Văn phong'
  });

  const PLACEMENT_ITEMS = Object.freeze([
    // ---------------- B1 (4.5 - 5.0) ----------------
    {
      id: 'b1_read_1',
      cefr: 'B1',
      difficulty: 4.5,
      domain: 'reading',
      passage: 'Urban vertical farms use controlled indoor lighting and hydroponic systems to grow leafy greens year-round. Because water is recirculated in a closed loop, these farms consume up to 90% less water than conventional open-field agriculture.',
      prompt: 'Vertical farms use more water than traditional outdoor farming.',
      opts: ['TRUE', 'FALSE', 'NOT GIVEN'],
      ans: 'FALSE',
      exp: 'Đoạn văn nêu rõ "consume up to 90% less water" (tiêu thụ ít hơn tới 90% nước), trái nghĩa với câu hỏi.'
    },
    {
      id: 'b1_read_2',
      cefr: 'B1',
      difficulty: 4.9,
      domain: 'reading',
      passage: 'Many city libraries now stay open until 9 p.m. on weekdays so that office workers and university students can borrow books or use quiet study rooms after work.',
      prompt: 'Why do many city libraries extend their weekday opening hours?',
      opts: [
        'To reduce electricity costs during the day',
        'To allow workers and students to visit in the evening',
        'To host weekend community markets'
      ],
      ans: 'To allow workers and students to visit in the evening',
      exp: 'Mục đích được nêu rõ sau "so that": giúp nhân viên văn phòng và sinh viên mượn sách hoặc học bài sau giờ làm.'
    },
    {
      id: 'b1_gram_1',
      cefr: 'B1',
      difficulty: 4.5,
      domain: 'grammar',
      prompt: 'The annual research report ____ by the university team last month.',
      opts: ['published', 'was published', 'has publishing', 'is publish'],
      ans: 'was published',
      exp: 'Câu bị động ở thì quá khứ đơn ("last month" + "by the university team").'
    },
    {
      id: 'b1_gram_2',
      cefr: 'B1',
      difficulty: 5.0,
      domain: 'grammar',
      prompt: '____ the high initial cost, solar panels are becoming popular among homeowners.',
      opts: ['Although', 'Despite', 'However', 'Because'],
      ans: 'Despite',
      exp: 'Sau chỗ trống là cụm danh từ "the high initial cost" nên phải dùng giới từ "Despite" (không dùng liên từ "Although").'
    },
    {
      id: 'b1_voc_1',
      cefr: 'B1',
      difficulty: 4.6,
      domain: 'vocab',
      prompt: 'Public transport helps ____ traffic congestion in crowded city centres.',
      opts: ['reduce', 'increase', 'ignore', 'invent'],
      ans: 'reduce',
      exp: 'Collocation chuẩn: "reduce traffic congestion" (giảm ùn tắc giao thông).'
    },
    {
      id: 'b1_voc_2',
      cefr: 'B1',
      difficulty: 5.0,
      domain: 'vocab',
      prompt: 'A sharp ____ in global temperatures was recorded over the past decade.',
      opts: ['increase', 'increasing', 'increased', 'increasingly'],
      ans: 'increase',
      exp: 'Sau mạo từ "A" và tính từ "sharp" cần một danh từ ("increase").'
    },
    {
      id: 'b1_prec_1',
      cefr: 'B1',
      difficulty: 4.7,
      domain: 'precision',
      prompt: 'Students ____ attend classes regularly tend to achieve higher scores.',
      opts: ['which', 'who', 'whom', 'where'],
      ans: 'who',
      exp: 'Đại từ quan hệ làm chủ ngữ chỉ người ("Students") cho động từ "attend" là "who".'
    },
    {
      id: 'b1_prec_2',
      cefr: 'B1',
      difficulty: 5.1,
      domain: 'precision',
      prompt: 'Chọn câu đúng ngữ pháp và tự nhiên nhất cho IELTS Writing Task 1:',
      opts: [
        'The number of tourists rose sharply between 2015 and 2020.',
        'The number of tourists was rose sharply between 2015 and 2020.',
        'The amount of tourists rose sharply between 2015 and 2020.'
      ],
      ans: 'The number of tourists rose sharply between 2015 and 2020.',
      exp: '"Tourists" là danh từ đếm được số nhiều nên dùng "The number of", và "rise/rose" là nội động từ không chia bị động.'
    },

    // ---------------- B2 (5.5 - 6.2) ----------------
    {
      id: 'b2_read_1',
      cefr: 'B2',
      difficulty: 5.5,
      domain: 'reading',
      passage: 'While remote work has lowered commuting stress for many employees, recent surveys suggest that younger staff often miss informal mentoring. Consequently, several technology firms have adopted hybrid schedules rather than closing their offices entirely.',
      prompt: 'What is the writer’s main point about remote work in technology firms?',
      opts: [
        'It has completely replaced traditional offices in all companies.',
        'It brings benefits, but mentoring gaps have led firms toward hybrid models.',
        'Younger staff prefer working from home five days a week.'
      ],
      ans: 'It brings benefits, but mentoring gaps have led firms toward hybrid models.',
      exp: 'Bài đọc cân bằng giữa lợi ích (giảm áp lực đi lại) và hạn chế (thiếu hướng dẫn trực tiếp) dẫn đến giải pháp kết hợp (hybrid).'
    },
    {
      id: 'b2_read_2',
      cefr: 'B2',
      difficulty: 6.1,
      domain: 'reading',
      passage: 'Critics argue that congestion charges unfairly penalise low-income commuters who lack reliable train links. Supporters counter that revenue from the fee is reinvested directly into bus networks, though measurable improvements often take several years to appear.',
      prompt: 'The writer implies that public transport upgrades funded by congestion charges:',
      opts: [
        'immediately solve all problems for low-income commuters.',
        'never benefit bus passengers in outer districts.',
        'do not produce instant results even when funds are reinvested.'
      ],
      ans: 'do not produce instant results even when funds are reinvested.',
      exp: 'Cụm "measurable improvements often take several years to appear" cho thấy hiệu quả không đến ngay lập tức.'
    },
    {
      id: 'b2_gram_1',
      cefr: 'B2',
      difficulty: 5.6,
      domain: 'grammar',
      prompt: '____ extracted from the plant, the oil is filtered and stored in sealed tanks.',
      opts: ['Once', 'During', 'Despite', 'Because of'],
      ans: 'Once',
      exp: 'Mệnh đề phân từ rút gọn mô tả quy trình (3D Process Task 1): "Once extracted..." = Ngay sau khi được chiết xuất.'
    },
    {
      id: 'b2_gram_2',
      cefr: 'B2',
      difficulty: 6.2,
      domain: 'grammar',
      prompt: 'Were governments ____ more heavily in vocational training, youth unemployment could fall substantially.',
      opts: ['invest', 'to invest', 'investing', 'invested'],
      ans: 'to invest',
      exp: 'Đảo ngữ câu điều kiện loại 2 giả định tương lai: "Were + S + to V, S + could/would + V".'
    },
    {
      id: 'b2_voc_1',
      cefr: 'B2',
      difficulty: 5.7,
      domain: 'vocab',
      prompt: 'Rapid urban expansion has put considerable ____ on ageing water infrastructure.',
      opts: ['strain', 'benefit', 'margin', 'habit'],
      ans: 'strain',
      exp: 'Collocation B2+: "put strain/pressure on infrastructure" (gây áp lực lên cơ sở hạ tầng).'
    },
    {
      id: 'b2_voc_2',
      cefr: 'B2',
      difficulty: 6.1,
      domain: 'vocab',
      prompt: 'By 2030, renewable energy accounted for 40% of total output, ____ that of coal.',
      opts: ['triple', 'three', 'tripling', 'tripled'],
      ans: 'triple',
      exp: 'Cấu trúc so sánh số liệu Task 1: "...40% of total output, triple that of coal" (gấp ba lần mức của than đá).'
    },
    {
      id: 'b2_prec_1',
      cefr: 'B2',
      difficulty: 5.8,
      domain: 'precision',
      prompt: 'Chọn câu diễn đạt khách quan và chuẩn IELTS Task 2 nhất:',
      opts: [
        'Social media definitely destroys every teenager’s mental health.',
        'Excessive use of social media is likely to affect adolescents’ wellbeing.',
        'Nowadays, social media is a hot potato that ruins young people.'
      ],
      ans: 'Excessive use of social media is likely to affect adolescents’ wellbeing.',
      exp: 'Tránh khẳng định tuyệt đối ("definitely", "every") và thành ngữ sáo rỗng ("hot potato"); dùng hedging "is likely to".'
    },
    {
      id: 'b2_prec_2',
      cefr: 'B2',
      difficulty: 6.2,
      domain: 'precision',
      prompt: 'Tìm câu KHÔNG mắc lỗi sai chủ ngữ (dangling modifier):',
      opts: [
        'Having analysed the survey data, several clear patterns emerged.',
        'Having analysed the survey data, the researchers identified several clear patterns.',
        'After analysing the survey data, it was clear that patterns emerged.'
      ],
      ans: 'Having analysed the survey data, the researchers identified several clear patterns.',
      exp: 'Chủ ngữ thực hiện hành động "analysed" phải là "the researchers", không phải "several clear patterns".'
    },

    // ---------------- C1 (6.7 - 7.5) ----------------
    {
      id: 'c1_read_1',
      cefr: 'C1',
      difficulty: 6.8,
      domain: 'reading',
      passage: 'Aggregate productivity gains can conceal uneven distributional effects across regions. A policy judged successful by national averages may simultaneously erode economic security in communities dependent on a single legacy industry.',
      prompt: 'Why does the writer caution against relying solely on national averages?',
      opts: [
        'National statistics are usually fabricated by local authorities.',
        'Headline averages can mask concentrated losses in specific communities.',
        'Productivity gains inevitably reduce economic security everywhere.'
      ],
      ans: 'Headline averages can mask concentrated losses in specific communities.',
      exp: '"Conceal uneven distributional effects" = che khuất sự phân bổ bất bình đẳng giữa các khu vực/cộng đồng.'
    },
    {
      id: 'c1_read_2',
      cefr: 'C1',
      difficulty: 7.4,
      domain: 'reading',
      passage: 'Correlation between early digital exposure and shortened attention spans does not, on its own, establish causation. Nevertheless, dismissing the association altogether overlooks how design incentives systematically reward fragmented engagement.',
      prompt: 'Which description best captures the writer’s stance?',
      opts: [
        'Uncritical acceptance that screens directly cause attention disorders.',
        'Total rejection of any link between digital platforms and attention.',
        'Qualified scrutiny: avoiding causal overclaims while acknowledging design risks.'
      ],
      ans: 'Qualified scrutiny: avoiding causal overclaims while acknowledging design risks.',
      exp: 'Tác giả vừa tránh kết luận nhân quả vội vàng ("does not establish causation"), vừa không phủ nhận rủi ro từ cơ chế thiết kế nền tảng.'
    },
    {
      id: 'c1_gram_1',
      cefr: 'C1',
      difficulty: 6.8,
      domain: 'grammar',
      prompt: 'Not only ____ regional disparities, but it also accelerated outward migration.',
      opts: [
        'the policy widened',
        'did the policy widen',
        'widened the policy',
        'was the policy widen'
      ],
      ans: 'did the policy widen',
      exp: 'Đảo ngữ với "Not only" đứng đầu câu: "Not only + trợ động từ (did) + S + V nguyên thể".'
    },
    {
      id: 'c1_gram_2',
      cefr: 'C1',
      difficulty: 7.3,
      domain: 'grammar',
      prompt: 'Chọn phương án sử dụng Nominalization (danh từ hóa) tự nhiên nhất ở Band 7.5+:',
      opts: [
        'Because people are migrating rapidly to cities, housing is becoming unaffordable.',
        'Rapid urban migration has contributed to declining housing affordability.',
        'The rapidness of people migrating to cities makes houses cannot be afforded.'
      ],
      ans: 'Rapid urban migration has contributed to declining housing affordability.',
      exp: 'Danh từ hóa cụm động từ thành "Rapid urban migration" và "declining housing affordability" giúp câu cô đọng, chuẩn văn phong học thuật C1.'
    },
    {
      id: 'c1_voc_1',
      cefr: 'C1',
      difficulty: 6.9,
      domain: 'vocab',
      prompt: 'Granted, automation may displace routine roles; ____, historical transitions suggest new categories of work often emerge.',
      opts: ['nevertheless', 'moreover', 'consequently', 'similarly'],
      ans: 'nevertheless',
      exp: 'Cấu trúc nhượng bộ – phản biện (Concession): "Granted, ...; nevertheless, ..." (Thừa nhận một mặt, tuy nhiên...).'
    },
    {
      id: 'c1_voc_2',
      cefr: 'C1',
      difficulty: 7.4,
      domain: 'vocab',
      prompt: 'Such subsidies may prove ____ if regulators fail to monitor how funds are allocated.',
      opts: ['counterproductive', 'unanimous', 'interchangeable', 'hospitable'],
      ans: 'counterproductive',
      exp: '"Counterproductive" = phản tác dụng (từ vựng C1 rất đắt giá khi phân tích hệ quả chính sách).'
    },
    {
      id: 'c1_prec_1',
      cefr: 'C1',
      difficulty: 7.0,
      domain: 'precision',
      prompt: 'Trong IELTS Writing Band 7.5+, câu nào dùng Hedging (giảm nhẹ khẳng định) chuẩn xác nhất?',
      opts: [
        'Public funding for the arts is arguably justified on cultural rather than purely financial grounds.',
        'Public funding for the arts is 100% justified and nobody can deny its value.',
        'Public funding for the arts might maybe be good in some ways.'
      ],
      ans: 'Public funding for the arts is arguably justified on cultural rather than purely financial grounds.',
      exp: '"Arguably" + "rather than purely..." thể hiện lập luận sắc bén nhưng có giới hạn học thuật chuẩn C1.'
    },
    {
      id: 'c1_prec_2',
      cefr: 'C1',
      difficulty: 7.5,
      domain: 'precision',
      prompt: 'Khi nào KHÔNG nên dùng đảo ngữ (Inversion) trong IELTS Writing Task 2?',
      opts: [
        'Khi muốn nhấn mạnh hai khía cạnh song song bằng "Not only... but also".',
        'Khi đảo ngữ làm mờ chủ thể hành động, ngắt mạch liên kết hoặc phô trương quá mức không cần thiết.',
        'Khi viết đoạn kết bài để tóm tắt lại quan điểm cá nhân.'
      ],
      ans: 'Khi đảo ngữ làm mờ chủ thể hành động, ngắt mạch liên kết hoặc phô trương quá mức không cần thiết.',
      exp: 'Nguyên tắc Band 7.5+: ưu tiên Precision và mạch lạc (Coherence) hơn là nhồi cấu trúc phức tạp một cách gượng gạo.'
    }
  ]);

  function clampTheta(value) {
    return Math.max(4.0, Math.min(8.0, Math.round(value * 100) / 100));
  }

  function expectedProb(theta, difficulty) {
    return 1 / (1 + Math.exp(-(theta - difficulty) * 1.4));
  }

  function bandToCourseKey(theta) {
    if (theta < 5.35) return 'foundation';
    if (theta < 6.65) return 'intensive';
    return 'mastery';
  }

  function createPlacementSession(options) {
    const opts = options || {};
    return {
      theta: Number.isFinite(opts.initialTheta) ? clampTheta(opts.initialTheta) : 5.5,
      minQuestions: Number.isFinite(opts.minQuestions) ? opts.minQuestions : 8,
      maxQuestions: Number.isFinite(opts.maxQuestions) ? opts.maxQuestions : 12,
      history: [],
      completed: false
    };
  }

  function selectNextItem(state, items) {
    const pool = Array.isArray(items) && items.length ? items : PLACEMENT_ITEMS;
    if (!state || state.completed || state.history.length >= state.maxQuestions) return null;
    const usedIds = new Set(state.history.map(h => h.id));
    const remaining = pool.filter(item => !usedIds.has(item.id));
    if (!remaining.length) return null;

    const domainCounts = { reading: 0, grammar: 0, vocab: 0, precision: 0 };
    state.history.forEach(h => {
      if (domainCounts[h.domain] !== undefined) domainCounts[h.domain] += 1;
    });
    const lastDomain = state.history.length ? state.history[state.history.length - 1].domain : null;
    const minDomainCount = Math.min(...DOMAINS.map(d => domainCounts[d]));

    let best = remaining[0];
    let bestCost = Infinity;
    remaining.forEach(item => {
      const diffGap = Math.abs(item.difficulty - state.theta);
      const repeatDomainPenalty = item.domain === lastDomain ? 0.55 : 0;
      const domainBalancePenalty = (domainCounts[item.domain] - minDomainCount) * 0.35;
      const cost = diffGap + repeatDomainPenalty + domainBalancePenalty;
      if (cost < bestCost) {
        bestCost = cost;
        best = item;
      }
    });
    return best;
  }

  function shouldStopEarly(state) {
    const n = state.history.length;
    if (n >= state.maxQuestions) return true;
    if (n < state.minQuestions) return false;

    const coveredDomains = new Set(state.history.map(h => h.domain));
    if (coveredDomains.size < DOMAINS.length) return false;

    const recent = state.history.slice(-3);
    const recentCourses = new Set(recent.map(h => bandToCourseKey(h.thetaAfter)));
    const maxRecentStep = Math.max(...recent.map(h => Math.abs(h.thetaAfter - h.thetaBefore)));
    return recentCourses.size === 1 && maxRecentStep < 0.28;
  }

  function submitPlacementAnswer(state, item, selectedAnswer) {
    if (!state || state.completed || !item) return state;
    const isCorrect = String(selectedAnswer || '') === String(item.ans);
    const thetaBefore = state.theta;
    const prob = expectedProb(thetaBefore, item.difficulty);
    const k = 0.9 / (1 + 0.14 * state.history.length);
    const delta = k * ((isCorrect ? 1 : 0) - prob);
    const thetaAfter = clampTheta(thetaBefore + delta);

    const nextHistory = [
      ...state.history,
      {
        id: item.id,
        cefr: item.cefr,
        difficulty: item.difficulty,
        domain: item.domain,
        selected: selectedAnswer || 'Chưa chọn',
        ans: item.ans,
        isCorrect,
        exp: item.exp,
        prompt: item.prompt,
        thetaBefore,
        thetaAfter
      }
    ];

    const nextState = {
      ...state,
      theta: thetaAfter,
      history: nextHistory,
      completed: false
    };
    nextState.completed = shouldStopEarly(nextState);
    return nextState;
  }

  function computePlacementResult(state) {
    const history = (state && Array.isArray(state.history)) ? state.history : [];
    const theta = state ? clampTheta(state.theta) : 5.5;
    const total = history.length;
    const correct = history.filter(h => h.isCorrect).length;
    const courseKey = bandToCourseKey(theta);

    const domainStats = {};
    DOMAINS.forEach(d => {
      const subset = history.filter(h => h.domain === d);
      const ok = subset.filter(h => h.isCorrect).length;
      domainStats[d] = {
        label: DOMAIN_LABELS_VI[d],
        correct: ok,
        total: subset.length,
        accuracy: subset.length ? Math.round((ok / subset.length) * 100) : 0
      };
    });

    const sortedDomains = DOMAINS
      .filter(d => domainStats[d].total > 0)
      .sort((a, b) => domainStats[b].accuracy - domainStats[a].accuracy);
    const strongestDomain = sortedDomains.length ? domainStats[sortedDomains[0]].label : '';
    const weakestDomain = sortedDomains.length ? domainStats[sortedDomains[sortedDomains.length - 1]].label : '';

    let cefr = 'B1';
    let band = theta < 4.7 ? '4.0 – 4.5' : '5.0 – 5.5';
    let recommendedClass = 'Bands 4 - 5.5 (B1 · IELTS Foundation)';
    let unlockedTiers = [];
    let masteredSkills = [];

    if (courseKey === 'intensive') {
      cefr = 'B2';
      band = theta < 6.0 ? '5.5 – 6.0' : '6.0 – 6.5';
      recommendedClass = 'Bands 5.5 - 6.5 (B2 · IELTS Intensive)';
      unlockedTiers = ['intensive_m1'];
    } else if (courseKey === 'mastery') {
      cefr = 'C1';
      band = theta < 7.15 ? '6.5 – 7.0' : '7.5+';
      recommendedClass = 'Bands 6.5 - 7.5+ (C1 · IELTS Mastery)';
      unlockedTiers = ['mastery_m1'];
      if (theta >= 7.2 && domainStats.reading.total > 0 && domainStats.reading.accuracy >= 85) {
        masteredSkills = ['reading'];
      }
    }

    return {
      theta,
      cefr,
      band,
      courseKey,
      recommendedClass,
      unlockedTiers,
      masteredSkills,
      correct,
      total,
      accuracyPct: total ? Math.round((correct / total) * 100) : 0,
      domainStats,
      strongestDomain,
      weakestDomain,
      convergedEarly: total < (state ? state.maxQuestions : 12),
      history
    };
  }

  return {
    DOMAINS,
    DOMAIN_LABELS_VI,
    PLACEMENT_ITEMS,
    expectedProb,
    bandToCourseKey,
    createPlacementSession,
    selectNextItem,
    shouldStopEarly,
    submitPlacementAnswer,
    computePlacementResult
  };
});
