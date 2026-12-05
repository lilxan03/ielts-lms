(function (root, factory) {
    const api = factory(root);
    if (root) root.LMSEnglishForEveryone = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : null, function (root) {
    const BOOK_PDF_URL = '/downloads/English-for-Everyone.-Level-1-Beginner.-Course-Book.-2016-184p.-min.pdf';
    const STORAGE_KEY = 'lms_efe_progress_v1';

    const EFE_UNITS = Object.freeze([
        {
            id: 'efe-unit-01',
            unitNumber: 1,
            pages: '12–15',
            type: 'lesson',
            title: 'Introducing yourself',
            titleVi: 'Giới thiệu bản thân',
            newLanguage: 'Using “to be” with names',
            vocabularyTopic: 'Names and letters',
            newSkill: 'Saying your name',
            theory: {
                summaryVi: 'Dùng lời chào thân thiện ("Hello!" / "Hi!") và động từ "to be" ("I am" hoặc "My name is") để giới thiệu tên. Trong giao tiếp thường dùng dạng rút gọn ("I’m", "My name’s").',
                keyPoints: [
                    {
                        heading: 'Key Language: Saying your name (Giới thiệu tên)',
                        ruleVi: 'Dùng "I am + [Tên]" hoặc "My name is + [Tên]". Luôn viết hoa chữ cái đầu của tên riêng.',
                        examples: [
                            { en: 'Hello! I am Anna.', vi: 'Xin chào! Tôi là Anna.' },
                            { en: "Hi! I'm Lyla.", vi: 'Chào! Tôi là Lyla.' },
                            { en: 'My name is Joe.', vi: 'Tên tôi là Joe.' },
                            { en: "My name's Claire.", vi: 'Tên tôi là Claire.' }
                        ]
                    },
                    {
                        heading: 'Contractions (Dạng rút gọn)',
                        ruleVi: '"I am" rút gọn thành "I’m"; "name is" rút gọn thành "name’s".',
                        examples: [
                            { en: 'I am Sam. → I’m Sam.', vi: 'Tôi là Sam.' },
                            { en: 'My name is Jack. → My name’s Jack.', vi: 'Tên tôi là Jack.' }
                        ]
                    },
                    {
                        heading: 'Spelling your name (Đánh vần tên)',
                        ruleVi: 'Dùng "How do you spell your first/last name?" để hỏi cách đánh vần và đọc từng chữ cái.',
                        examples: [
                            { en: 'How do you spell your first name? — J-A-C-K.', vi: 'Bạn đánh vần tên của bạn thế nào? — J-A-C-K.' },
                            { en: 'How do you spell your last name? — S-M-I-T-H.', vi: 'Bạn đánh vần họ của bạn thế nào? — S-M-I-T-H.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'Hello / Hi', meaningVi: 'Xin chào (trang trọng / thân mật)', example: 'Hello! I am Tom.' },
                    { word: 'first name', meaningVi: 'tên (tên gọi)', example: 'My first name is Linh.' },
                    { word: 'last name', meaningVi: 'họ', example: 'My last name is Nguyen.' },
                    { word: 'spell', meaningVi: 'đánh vần', example: 'How do you spell your name?' }
                ]
            },
            exercises: [
                {
                    id: 'u1-q1',
                    type: 'fill',
                    sectionTitle: 'Rewrite in contracted form (Viết dạng rút gọn)',
                    prompt: 'I am Sarah. → ________ Sarah.',
                    placeholder: "Ví dụ: I'm",
                    answers: ["I'm", "I’m"],
                    explanationVi: '"I am" rút gọn thành "I’m".'
                },
                {
                    id: 'u1-q2',
                    type: 'fill',
                    sectionTitle: 'Rewrite in contracted form (Viết dạng rút gọn)',
                    prompt: 'My name is David. → My ________ David.',
                    placeholder: "Ví dụ: name's",
                    answers: ["name's", "name’s"],
                    explanationVi: '"name is" rút gọn thành "name’s".'
                },
                {
                    id: 'u1-q3',
                    type: 'choice',
                    sectionTitle: 'Choose the correct greeting & introduction',
                    prompt: 'Chọn câu giới thiệu đúng ngữ pháp:',
                    options: [
                        "Hi! I'm Maria.",
                        'Hi! I is Maria.',
                        'Hi! My name are Maria.',
                        'Hi! Am Maria.'
                    ],
                    answer: "Hi! I'm Maria.",
                    explanationVi: 'Chủ ngữ "I" đi với "am" (rút gọn thành "I’m").'
                },
                {
                    id: 'u1-q4',
                    type: 'choice',
                    sectionTitle: 'Spelling your name',
                    prompt: 'Để hỏi cách đánh vần họ của ai đó, bạn nói:',
                    options: [
                        'How do you spell your last name?',
                        'What is your spell name?',
                        'How are you spell last name?',
                        'Where do you spell your name?'
                    ],
                    answer: 'How do you spell your last name?',
                    explanationVi: 'Mẫu câu chuẩn: "How do you spell your first/last name?"'
                },
                {
                    id: 'u1-q5',
                    type: 'fill',
                    sectionTitle: 'Complete the sentence',
                    prompt: 'Hello, ________ name is Alex.',
                    placeholder: 'my',
                    answers: ['my'],
                    explanationVi: 'Dùng "My name is..." để giới thiệu tên mình.'
                }
            ]
        },
        {
            id: 'efe-unit-02',
            unitNumber: 2,
            pages: '16–17',
            type: 'vocabulary',
            title: 'Vocabulary: Countries & Nationalities',
            titleVi: 'Từ vựng: Quốc gia & Quốc tịch',
            newLanguage: 'Country names and nationality adjectives',
            vocabularyTopic: 'Countries and nationalities',
            newSkill: 'Naming countries and nationalities',
            theory: {
                summaryVi: 'Phân biệt danh từ chỉ quốc gia (Country) và tính từ/danh từ chỉ quốc tịch (Nationality). Tên quốc gia và quốc tịch luôn viết hoa chữ cái đầu.',
                keyPoints: [
                    {
                        heading: 'Countries vs Nationalities (Quốc gia và Quốc tịch)',
                        ruleVi: 'Nhiều quốc tịch kết thúc bằng đuôi -an / -ian, -ish, -ese, hoặc dạng bất quy tắc.',
                        examples: [
                            { en: 'the UK → British', vi: 'Vương quốc Anh → người Anh' },
                            { en: 'the US → American', vi: 'Hoa Kỳ → người Mỹ' },
                            { en: 'Japan → Japanese', vi: 'Nhật Bản → người Nhật' },
                            { en: 'Vietnam → Vietnamese', vi: 'Việt Nam → người Việt Nam' },
                            { en: 'France → French', vi: 'Pháp → người Pháp' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'the UK / British', meaningVi: 'Vương quốc Anh / thuộc Anh', example: 'She is from the UK. She is British.' },
                    { word: 'the US / American', meaningVi: 'Mỹ / người Mỹ', example: 'He is American.' },
                    { word: 'Australia / Australian', meaningVi: 'Úc / người Úc', example: 'They are Australian.' },
                    { word: 'Brazil / Brazilian', meaningVi: 'Brazil / người Brazil', example: 'Maria is Brazilian.' },
                    { word: 'China / Chinese', meaningVi: 'Trung Quốc / người Trung Quốc', example: 'Li is Chinese.' },
                    { word: 'Germany / German', meaningVi: 'Đức / người Đức', example: 'Hans is German.' },
                    { word: 'Spain / Spanish', meaningVi: 'Tây Ban Nha / người Tây Ban Nha', example: 'Carlos is Spanish.' },
                    { word: 'Japan / Japanese', meaningVi: 'Nhật Bản / người Nhật', example: 'Yuki is Japanese.' }
                ]
            },
            exercises: [
                {
                    id: 'u2-q1',
                    type: 'fill',
                    sectionTitle: 'Write the nationality for each country',
                    prompt: 'Japan → ________',
                    placeholder: 'Japanese',
                    answers: ['Japanese'],
                    explanationVi: 'Quốc tịch của Japan là Japanese (nhớ viết hoa chữ J).'
                },
                {
                    id: 'u2-q2',
                    type: 'fill',
                    sectionTitle: 'Write the nationality for each country',
                    prompt: 'Brazil → ________',
                    placeholder: 'Brazilian',
                    answers: ['Brazilian'],
                    explanationVi: 'Quốc tịch của Brazil là Brazilian.'
                },
                {
                    id: 'u2-q3',
                    type: 'choice',
                    sectionTitle: 'Match country to nationality',
                    prompt: 'Người đến từ "the UK" có quốc tịch là:',
                    options: ['British', 'UKish', 'England', 'American'],
                    answer: 'British',
                    explanationVi: 'the UK → British.'
                },
                {
                    id: 'u2-q4',
                    type: 'choice',
                    sectionTitle: 'Match country to nationality',
                    prompt: 'Chọn quốc tịch đúng của "France":',
                    options: ['French', 'Francian', 'Franch', 'Franceese'],
                    answer: 'French',
                    explanationVi: 'France → French.'
                },
                {
                    id: 'u2-q5',
                    type: 'fill',
                    sectionTitle: 'Write the nationality for each country',
                    prompt: 'Spain → ________',
                    placeholder: 'Spanish',
                    answers: ['Spanish'],
                    explanationVi: 'Spain → Spanish.'
                }
            ]
        },
        {
            id: 'efe-unit-03',
            unitNumber: 3,
            pages: '18–21',
            type: 'lesson',
            title: 'Talking about yourself',
            titleVi: 'Nói về bản thân (Tuổi & Quê quán)',
            newLanguage: '“To be” with ages and nationalities',
            vocabularyTopic: 'Numbers and nationalities',
            newSkill: 'Talking about yourself',
            theory: {
                summaryVi: 'Dùng động từ "to be" (am / is / are) để nói tuổi và quốc tịch/quê quán. Phân biệt "from + Quốc gia" và tính từ chỉ quốc tịch.',
                keyPoints: [
                    {
                        heading: 'How to form: "To be" with ages (Nói tuổi)',
                        ruleVi: 'I am / You are / He is / She is / We are / They are + [số tuổi] (+ years old).',
                        examples: [
                            { en: 'I am 25 years old.', vi: 'Tôi 25 tuổi.' },
                            { en: "She's 30.", vi: 'Cô ấy 30 tuổi.' },
                            { en: 'They are 18 years old.', vi: 'Họ 18 tuổi.' }
                        ]
                    },
                    {
                        heading: 'Saying where you’re from (Nói nơi xuất thân)',
                        ruleVi: 'Dùng "from + [Tên quốc gia]" hoặc dùng trực tiếp "[Tính từ quốc tịch]" không có "from".',
                        examples: [
                            { en: 'I am from Australia.', vi: 'Tôi đến từ Úc. (dùng from + danh từ quốc gia)' },
                            { en: 'I am Australian.', vi: 'Tôi là người Úc. (dùng tính từ quốc tịch, KHÔNG dùng from)' },
                            { en: 'Where are you from?', vi: 'Bạn đến từ đâu?' }
                        ]
                    },
                    {
                        heading: 'Pronunciation: Similar sounding numbers',
                        ruleVi: 'Chú ý trọng âm: số đuôi -teen (thirTEEN, fourTEEN) nhấn âm cuối; số tròn chục -ty (THIRty, FORty) nhấn âm đầu.',
                        examples: [
                            { en: '13 (thirTEEN) vs 30 (THIRty)', vi: 'mười ba vs ba mươi' },
                            { en: '15 (fifTEEN) vs 50 (FIFty)', vi: 'mười lăm vs năm mươi' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'twenty-one (21)', meaningVi: 'hai mươi mốt', example: 'I am twenty-one years old.' },
                    { word: 'thirty (30)', meaningVi: 'ba mươi', example: 'He is thirty.' },
                    { word: 'forty (40)', meaningVi: 'bốn mươi', example: 'My dad is forty.' },
                    { word: 'where', meaningVi: 'ở đâu', example: 'Where are you from?' }
                ]
            },
            exercises: [
                {
                    id: 'u3-q1',
                    type: 'fill',
                    sectionTitle: 'Fill in the gaps with the correct form of "to be"',
                    prompt: 'She ________ 24 years old.',
                    placeholder: 'is',
                    answers: ['is'],
                    explanationVi: 'Chủ ngữ "She" đi với "is".'
                },
                {
                    id: 'u3-q2',
                    type: 'fill',
                    sectionTitle: 'Fill in the gaps with the correct form of "to be"',
                    prompt: 'We ________ from Vietnam.',
                    placeholder: 'are',
                    answers: ['are'],
                    explanationVi: 'Chủ ngữ "We" đi với "are".'
                },
                {
                    id: 'u3-q3',
                    type: 'fill',
                    sectionTitle: 'Write the number as a word',
                    prompt: '45 → ________',
                    placeholder: 'forty-five',
                    answers: ['forty-five', 'forty five'],
                    explanationVi: '45 viết là "forty-five" (chú ý "forty" không có chữ "u").'
                },
                {
                    id: 'u3-q4',
                    type: 'choice',
                    sectionTitle: 'Country vs Nationality',
                    prompt: 'Chọn câu ĐÚNG ngữ pháp:',
                    options: [
                        'He is from Canada.',
                        'He is from Canadian.',
                        'He is Canada.',
                        'He from Canada.'
                    ],
                    answer: 'He is from Canada.',
                    explanationVi: 'Sau "from" là tên quốc gia (Canada). Nếu dùng quốc tịch thì viết "He is Canadian.".'
                },
                {
                    id: 'u3-q5',
                    type: 'choice',
                    sectionTitle: 'Asking where someone is from',
                    prompt: 'Câu hỏi đúng để hỏi quê quán là:',
                    options: [
                        'Where are you from?',
                        'Where is you from?',
                        'What are you from?',
                        'How are you from?'
                    ],
                    answer: 'Where are you from?',
                    explanationVi: '"Where" dùng để hỏi nơi chốn; "you" đi với "are".'
                }
            ]
        },
        {
            id: 'efe-unit-04',
            unitNumber: 4,
            pages: '22–23',
            type: 'vocabulary',
            title: 'Vocabulary: Family and pets',
            titleVi: 'Từ vựng: Gia đình & Thú cưng',
            newLanguage: 'Family members and domestic animals',
            vocabularyTopic: 'Family and pets',
            newSkill: 'Naming family members and pets',
            theory: {
                summaryVi: 'Từ vựng cơ bản về các thành viên trong gia đình (parents, siblings, grandparents, cousins) và thú cưng quen thuộc.',
                keyPoints: [
                    {
                        heading: 'Immediate & Extended Family (Gia đình)',
                        ruleVi: 'Phân biệt danh từ số ít và danh từ gộp (parents = mother + father; children = sons/daughters).',
                        examples: [
                            { en: 'mother (mom) / father (dad) → parents', vi: 'mẹ / bố → bố mẹ' },
                            { en: 'brother / sister', vi: 'anh em trai / chị em gái' },
                            { en: 'grandmother / grandfather → grandparents', vi: 'bà / ông → ông bà' },
                            { en: 'aunt / uncle / cousin', vi: 'cô dì / chú bác / anh chị em họ' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'husband / wife', meaningVi: 'chồng / vợ', example: 'This is my husband, Dan.' },
                    { word: 'son / daughter', meaningVi: 'con trai / con gái', example: 'They have one son and one daughter.' },
                    { word: 'dog / cat / rabbit', meaningVi: 'chó / mèo / thỏ', example: 'My pet is a rabbit.' },
                    { word: 'parrot / tortoise', meaningVi: 'con vẹt / con rùa cạn', example: 'He has a green parrot.' }
                ]
            },
            exercises: [
                {
                    id: 'u4-q1',
                    type: 'choice',
                    sectionTitle: 'Family vocabulary',
                    prompt: 'Your mother and father together are your ________.',
                    options: ['parents', 'cousins', 'grandparents', 'siblings'],
                    answer: 'parents',
                    explanationVi: '"parents" nghĩa là bố mẹ.'
                },
                {
                    id: 'u4-q2',
                    type: 'choice',
                    sectionTitle: 'Family vocabulary',
                    prompt: 'Your aunt’s or uncle’s child is your ________.',
                    options: ['cousin', 'brother', 'nephew', 'son'],
                    answer: 'cousin',
                    explanationVi: 'Con của cô/dì/chú/bác là "cousin" (anh/chị/em họ).'
                },
                {
                    id: 'u4-q3',
                    type: 'fill',
                    sectionTitle: 'Complete the pair',
                    prompt: 'husband ↔ ________ (vợ)',
                    placeholder: 'wife',
                    answers: ['wife'],
                    explanationVi: 'Cặp đối ứng: husband (chồng) – wife (vợ).'
                },
                {
                    id: 'u4-q4',
                    type: 'fill',
                    sectionTitle: 'Complete the pair',
                    prompt: 'son ↔ ________ (con gái)',
                    placeholder: 'daughter',
                    answers: ['daughter'],
                    explanationVi: 'Cặp đối ứng: son (con trai) – daughter (con gái).'
                }
            ]
        },
        {
            id: 'efe-unit-05',
            unitNumber: 5,
            pages: '24–27',
            type: 'lesson',
            title: 'Things you have',
            titleVi: 'Sở hữu & Chỉ định từ (This / That)',
            newLanguage: 'Possessive adjectives; “this” and “that”',
            vocabularyTopic: 'Animals and family',
            newSkill: 'Talking about who things belong to',
            theory: {
                summaryVi: 'Tính từ sở hữu (my, your, his, her, its, our, their) đứng trước danh từ để chỉ vật thuộc về ai. "This" dùng cho vật ở gần, "That" dùng cho vật ở xa.',
                keyPoints: [
                    {
                        heading: 'Possessive adjectives (Tính từ sở hữu)',
                        ruleVi: 'I → my | you → your | he → his | she → her | it → its | we → our | they → their.',
                        examples: [
                            { en: 'I own the cat. → This is my cat.', vi: 'Đây là con mèo của tôi.' },
                            { en: 'The dog belongs to a woman. → It is her dog.', vi: 'Đó là con chó của cô ấy.' },
                            { en: 'The parrot belongs to a man. → It is his parrot.', vi: 'Đó là con vẹt của anh ấy.' },
                            { en: 'They are our parents.', vi: 'Họ là bố mẹ của chúng tôi.' }
                        ]
                    },
                    {
                        heading: '“This” and “That” (Chỉ định từ số ít)',
                        ruleVi: 'Dùng "this" cho 1 vật ở gần người nói; dùng "that" cho 1 vật ở xa người nói.',
                        examples: [
                            { en: 'This is my dog. (gần)', vi: 'Đây là con chó của tôi.' },
                            { en: 'That is your rabbit. (xa)', vi: 'Kia là con thỏ của bạn.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'my / your', meaningVi: 'của tôi / của bạn', example: 'This is my bag.' },
                    { word: 'his / her / its', meaningVi: 'của anh ấy / cô ấy / nó', example: 'Her cat is white.' },
                    { word: 'our / their', meaningVi: 'của chúng tôi / của họ', example: 'Their house is big.' },
                    { word: 'this / that', meaningVi: 'cái này (gần) / cái kia (xa)', example: 'That is my bike.' }
                ]
            },
            exercises: [
                {
                    id: 'u5-q1',
                    type: 'fill',
                    sectionTitle: 'Fill in the gaps with possessive adjectives',
                    prompt: 'She has a dog. It is ________ dog.',
                    placeholder: 'her',
                    answers: ['her'],
                    explanationVi: 'Chủ sở hữu là "She" → tính từ sở hữu là "her".'
                },
                {
                    id: 'u5-q2',
                    type: 'fill',
                    sectionTitle: 'Fill in the gaps with possessive adjectives',
                    prompt: 'We have a car. It is ________ car.',
                    placeholder: 'our',
                    answers: ['our'],
                    explanationVi: 'Chủ sở hữu là "We" → tính từ sở hữu là "our".'
                },
                {
                    id: 'u5-q3',
                    type: 'fill',
                    sectionTitle: 'Fill in the gaps with possessive adjectives',
                    prompt: 'He has a parrot. It is ________ parrot.',
                    placeholder: 'his',
                    answers: ['his'],
                    explanationVi: 'Chủ sở hữu là "He" → tính từ sở hữu là "his".'
                },
                {
                    id: 'u5-q4',
                    type: 'choice',
                    sectionTitle: '“This” or “That”',
                    prompt: 'Con chó đang nằm ngay cạnh bạn (gần). Bạn nói:',
                    options: [
                        'This is my dog.',
                        'That is my dog.',
                        'These is my dog.',
                        'Those is my dog.'
                    ],
                    answer: 'This is my dog.',
                    explanationVi: 'Vật số ít ở gần người nói → dùng "This".'
                },
                {
                    id: 'u5-q5',
                    type: 'choice',
                    sectionTitle: 'Correct the error',
                    prompt: 'Chọn câu đúng: "They live with they parents."',
                    options: [
                        'They live with their parents.',
                        'They live with them parents.',
                        'They live with theirs parents.',
                        'They live with there parents.'
                    ],
                    answer: 'They live with their parents.',
                    explanationVi: 'Trước danh từ "parents" phải dùng tính từ sở hữu "their".'
                }
            ]
        },
        {
            id: 'efe-unit-06',
            unitNumber: 6,
            pages: '28–29',
            type: 'lesson',
            title: 'Using apostrophes',
            titleVi: 'Dấu lược sở hữu cách (’s / s’)',
            newLanguage: 'Possessive apostrophe',
            vocabularyTopic: 'Family and pets',
            newSkill: 'Talking about belonging',
            theory: {
                summaryVi: 'Dùng dấu lược (’) để chỉ quyền sở hữu: thêm ’s sau danh từ số ít, chỉ thêm ’ sau danh từ số nhiều tận cùng bằng s.',
                keyPoints: [
                    {
                        heading: 'Apostrophe with “s” (Sở hữu cách số ít)',
                        ruleVi: 'Danh từ số ít + ’s. Nếu sở hữu chung của nhiều người, chỉ thêm ’s vào tên người cuối cùng.',
                        examples: [
                            { en: "Sarah's dog", vi: 'con chó của Sarah' },
                            { en: "Ben and Emma's house", vi: 'ngôi nhà chung của Ben và Emma' }
                        ]
                    },
                    {
                        heading: 'Apostrophes and plural nouns (Sở hữu cách số nhiều)',
                        ruleVi: 'Danh từ số nhiều có -s → chỉ thêm dấu lược (’). Danh từ số nhiều bất quy tắc (children, men, women) → thêm ’s.',
                        examples: [
                            { en: "my parents' car", vi: 'xe hơi của bố mẹ tôi' },
                            { en: "the children's toys", vi: 'đồ chơi của bọn trẻ' }
                        ]
                    }
                ],
                vocabList: [
                    { word: "Peter's", meaningVi: 'của Peter', example: "That is Peter's sister." },
                    { word: "parents'", meaningVi: 'của bố mẹ (số nhiều)', example: "This is my parents' house." },
                    { word: "children's", meaningVi: 'của bọn trẻ', example: "The children's books are here." }
                ]
            },
            exercises: [
                {
                    id: 'u6-q1',
                    type: 'fill',
                    sectionTitle: 'Rewrite using an apostrophe + "s"',
                    prompt: 'the cat that belongs to Tom → ________ cat',
                    placeholder: "Tom's",
                    answers: ["Tom's", "Tom’s"],
                    explanationVi: 'Danh từ số ít "Tom" + ’s → "Tom’s cat".'
                },
                {
                    id: 'u6-q2',
                    type: 'choice',
                    sectionTitle: 'Plural possessive apostrophe',
                    prompt: 'Chọn cách viết đúng cho "ngôi nhà của hai anh em trai tôi" (my brothers):',
                    options: [
                        "my brothers' house",
                        "my brother's house",
                        "my brothers's house",
                        'my brothers house'
                    ],
                    answer: "my brothers' house",
                    explanationVi: 'Danh từ số nhiều tận cùng bằng "s" (brothers) chỉ cần thêm dấu lược (’) ở cuối.'
                },
                {
                    id: 'u6-q3',
                    type: 'choice',
                    sectionTitle: 'Shared ownership',
                    prompt: 'Con chó thuộc về cả Dan và Mary:',
                    options: [
                        "Dan and Mary's dog",
                        "Dan's and Mary's dog",
                        "Dan and Marys' dog",
                        'Dan and Mary dog'
                    ],
                    answer: "Dan and Mary's dog",
                    explanationVi: 'Khi sở hữu chung, chỉ thêm ’s vào danh từ cuối cùng.'
                },
                {
                    id: 'u6-q4',
                    type: 'choice',
                    sectionTitle: 'Irregular plural possessive',
                    prompt: 'Chọn cụm đúng cho "phòng của bọn trẻ" (children):',
                    options: [
                        "the children's room",
                        "the childrens' room",
                        "the childrens's room",
                        'the children room'
                    ],
                    answer: "the children's room",
                    explanationVi: '"children" là số nhiều không tận cùng bằng "s" nên vẫn thêm ’s.'
                }
            ]
        },
        {
            id: 'efe-unit-07',
            unitNumber: 7,
            pages: '30–31',
            type: 'vocabulary',
            title: 'Vocabulary: Everyday things',
            titleVi: 'Từ vựng: Đồ vật hằng ngày',
            newLanguage: 'Everyday personal items',
            vocabularyTopic: 'Everyday things',
            newSkill: 'Naming personal possessions',
            theory: {
                summaryVi: 'Từ vựng các đồ vật cá nhân thường mang theo trong túi xách hoặc dùng hằng ngày.',
                keyPoints: [
                    {
                        heading: 'Common everyday items (Đồ dùng cá nhân)',
                        ruleVi: 'Ghi nhớ danh từ đếm được số ít và số nhiều của các đồ vật quen thuộc.',
                        examples: [
                            { en: 'a cell phone / a laptop / keys', vi: 'điện thoại di động / máy tính xách tay / chìa khóa' },
                            { en: 'a wallet / a purse / an ID card', vi: 'ví nam / ví nữ / thẻ căn cước' },
                            { en: 'glasses / sunglasses (luôn ở dạng số nhiều)', vi: 'kính mắt / kính râm' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'cell phone', meaningVi: 'điện thoại di động', example: 'My cell phone is in my bag.' },
                    { word: 'keys', meaningVi: 'chùm chìa khóa', example: 'Where are my keys?' },
                    { word: 'notebook', meaningVi: 'quyển sổ tay', example: 'She has a blue notebook.' },
                    { word: 'watch', meaningVi: 'đồng hồ đeo tay', example: 'That is an expensive watch.' },
                    { word: 'brush', meaningVi: 'bàn chải / lược', example: 'The brush is in Sarah’s bag.' },
                    { word: 'sandwich', meaningVi: 'bánh mì kẹp', example: 'Two sandwiches are in Tom’s bag.' }
                ]
            },
            exercises: [
                {
                    id: 'u7-q1',
                    type: 'choice',
                    sectionTitle: 'Everyday things',
                    prompt: 'Bạn dùng vật nào để mở cửa nhà?',
                    options: ['keys', 'notebook', 'sandwich', 'necklace'],
                    answer: 'keys',
                    explanationVi: '"keys" là chìa khóa.'
                },
                {
                    id: 'u7-q2',
                    type: 'choice',
                    sectionTitle: 'Everyday things',
                    prompt: 'Vật nào giúp bạn xem giờ trên cổ tay?',
                    options: ['watch', 'purse', 'ID card', 'apple'],
                    answer: 'watch',
                    explanationVi: '"watch" là đồng hồ đeo tay.'
                },
                {
                    id: 'u7-q3',
                    type: 'fill',
                    sectionTitle: 'Complete the word',
                    prompt: 'You write notes in a ________ (sổ tay).',
                    placeholder: 'notebook',
                    answers: ['notebook'],
                    explanationVi: '"notebook" = quyển sổ tay.'
                },
                {
                    id: 'u7-q4',
                    type: 'fill',
                    sectionTitle: 'Complete the word',
                    prompt: 'You carry money in a ________ (ví tiền).',
                    placeholder: 'wallet',
                    answers: ['wallet', 'purse'],
                    explanationVi: '"wallet" (ví) hoặc "purse" (ví nữ).'
                }
            ]
        },
        {
            id: 'efe-unit-08',
            unitNumber: 8,
            pages: '32–35',
            type: 'lesson',
            title: 'Talking about your things',
            titleVi: 'These / Those, Số nhiều & Đại từ sở hữu',
            newLanguage: '“These” and “those”; plural spelling; determiners & pronouns',
            vocabularyTopic: 'Possessions',
            newSkill: 'Using determiners and pronouns',
            theory: {
                summaryVi: '"These" (những cái này - gần) và "Those" (những cái kia - xa) đi với danh từ số nhiều và "are". Ngoài ra nắm quy tắc đổi danh từ sang số nhiều (-s, -es, -ies) và phân biệt tính từ sở hữu với đại từ sở hữu.',
                keyPoints: [
                    {
                        heading: '“These” and “Those” (Chỉ định từ số nhiều)',
                        ruleVi: '"These" là số nhiều của "this"; "Those" là số nhiều của "that". Luôn đi với động từ "are".',
                        examples: [
                            { en: 'These are my books. (gần)', vi: 'Đây là những quyển sách của tôi.' },
                            { en: 'Those are her bags. (xa)', vi: 'Kia là những chiếc túi của cô ấy.' }
                        ]
                    },
                    {
                        heading: 'Spelling rules for plurals (Quy tắc số nhiều)',
                        ruleVi: 'Thông thường thêm -s; tận cùng bằng -x, -ch, -sh, -s thêm -es; phụ âm + y đổi thành -ies.',
                        examples: [
                            { en: 'apple → apples | bottle → bottles', vi: 'thêm -s' },
                            { en: 'sandwich → sandwiches | watch → watches | brush → brushes', vi: 'thêm -es' },
                            { en: 'dictionary → dictionaries | diary → diaries', vi: 'phụ âm + y → -ies' }
                        ]
                    },
                    {
                        heading: 'Determiners vs Possessive Pronouns (Đại từ sở hữu)',
                        ruleVi: 'Tính từ sở hữu đứng TRƯỚC danh từ (my book). Đại từ sở hữu đứng SAU động từ và KHÔNG có danh từ theo sau (mine, yours, his, hers, ours, theirs).',
                        examples: [
                            { en: 'This is my bag. → This bag is mine.', vi: 'Cái túi này là của tôi.' },
                            { en: 'Those are her keys. → Those keys are hers.', vi: 'Những chiếc chìa khóa kia là của cô ấy.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'these / those', meaningVi: 'những cái này / những cái kia', example: 'These are my pens.' },
                    { word: 'mine / yours', meaningVi: 'cái của tôi / cái của bạn', example: 'This phone is mine.' },
                    { word: 'hers / his', meaningVi: 'cái của cô ấy / cái của anh ấy', example: 'The blue bag is hers.' },
                    { word: 'ours / theirs', meaningVi: 'cái của chúng tôi / của họ', example: 'Those books are theirs.' }
                ]
            },
            exercises: [
                {
                    id: 'u8-q1',
                    type: 'fill',
                    sectionTitle: 'Write the plural form',
                    prompt: 'watch → ________',
                    placeholder: 'watches',
                    answers: ['watches'],
                    explanationVi: 'Danh từ tận cùng bằng "-ch" thêm "-es" → "watches".'
                },
                {
                    id: 'u8-q2',
                    type: 'fill',
                    sectionTitle: 'Write the plural form',
                    prompt: 'dictionary → ________',
                    placeholder: 'dictionaries',
                    answers: ['dictionaries'],
                    explanationVi: 'Phụ âm "r" + "y" → bỏ "y" thêm "-ies" → "dictionaries".'
                },
                {
                    id: 'u8-q3',
                    type: 'fill',
                    sectionTitle: 'Rewrite using a possessive pronoun',
                    prompt: 'This is her laptop. → This laptop is ________.',
                    placeholder: 'hers',
                    answers: ['hers'],
                    explanationVi: 'Đại từ sở hữu tương ứng với "her" là "hers".'
                },
                {
                    id: 'u8-q4',
                    type: 'choice',
                    sectionTitle: '“These” or “Those”',
                    prompt: 'Chọn câu đúng ngữ pháp:',
                    options: [
                        'These are my sandwiches.',
                        'These is my sandwiches.',
                        'This are my sandwiches.',
                        'Those is my sandwich.'
                    ],
                    answer: 'These are my sandwiches.',
                    explanationVi: '"These" và "Those" đi với động từ số nhiều "are" và danh từ số nhiều.'
                },
                {
                    id: 'u8-q5',
                    type: 'fill',
                    sectionTitle: 'Rewrite using a possessive pronoun',
                    prompt: 'That is my diary. → That diary is ________.',
                    placeholder: 'mine',
                    answers: ['mine'],
                    explanationVi: 'Đại từ sở hữu tương ứng với "my" là "mine".'
                }
            ]
        },
        {
            id: 'efe-unit-09',
            unitNumber: 9,
            pages: '36–37',
            type: 'vocabulary',
            title: 'Vocabulary: Jobs',
            titleVi: 'Từ vựng: Nghề nghiệp & Số nhiều',
            newLanguage: 'Job titles and irregular job plurals',
            vocabularyTopic: 'Jobs',
            newSkill: 'Naming jobs and their plural forms',
            theory: {
                summaryVi: 'Học từ vựng nghề nghiệp phổ biến và quy tắc chuyển danh từ chỉ nghề nghiệp sang số nhiều.',
                keyPoints: [
                    {
                        heading: 'Plurals of job nouns (Số nhiều của danh từ nghề nghiệp)',
                        ruleVi: 'Đa số thêm -s/-es. Từ kết thúc bằng "-man" đổi thành "-men". Danh từ ghép 2 từ thì đổi từ thứ hai sang số nhiều.',
                        examples: [
                            { en: 'doctor → doctors | nurse → nurses', vi: 'bác sĩ / y tá' },
                            { en: 'businessman → businessmen | policewoman → policewomen', vi: 'doanh nhân / nữ cảnh sát' },
                            { en: 'bus driver → bus drivers | shop assistant → shop assistants', vi: 'tài xế xe buýt / nhân viên bán hàng' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'engineer', meaningVi: 'kỹ sư', example: 'My brother is an engineer.' },
                    { word: 'teacher', meaningVi: 'giáo viên', example: 'She is a teacher.' },
                    { word: 'chef', meaningVi: 'đầu bếp', example: 'He works as a chef.' },
                    { word: 'artist', meaningVi: 'họa sĩ / nghệ sĩ', example: 'She is an artist.' },
                    { word: 'waiter / waitress', meaningVi: 'nhân viên phục vụ (nam / nữ)', example: 'The waiter is very friendly.' },
                    { word: 'businessman', meaningVi: 'nam doanh nhân', example: 'Two businessmen are talking.' }
                ]
            },
            exercises: [
                {
                    id: 'u9-q1',
                    type: 'fill',
                    sectionTitle: 'Write the plural form of the job',
                    prompt: 'businessman → ________',
                    placeholder: 'businessmen',
                    answers: ['businessmen'],
                    explanationVi: 'Từ tận cùng bằng "-man" đổi thành "-men" → "businessmen".'
                },
                {
                    id: 'u9-q2',
                    type: 'fill',
                    sectionTitle: 'Write the plural form of the job',
                    prompt: 'bus driver → ________',
                    placeholder: 'bus drivers',
                    answers: ['bus drivers'],
                    explanationVi: 'Danh từ ghép 2 từ: chỉ thêm "-s" vào từ thứ hai → "bus drivers".'
                },
                {
                    id: 'u9-q3',
                    type: 'choice',
                    sectionTitle: 'Job vocabulary',
                    prompt: 'Ai là người nấu ăn chuyên nghiệp trong nhà hàng?',
                    options: ['chef', 'engineer', 'mechanic', 'dentist'],
                    answer: 'chef',
                    explanationVi: '"chef" là đầu bếp.'
                },
                {
                    id: 'u9-q4',
                    type: 'choice',
                    sectionTitle: 'Job vocabulary',
                    prompt: 'Ai là người khám và chữa răng?',
                    options: ['dentist', 'farmer', 'actor', 'pilot'],
                    answer: 'dentist',
                    explanationVi: '"dentist" là nha sĩ.'
                }
            ]
        },
        {
            id: 'efe-unit-10',
            unitNumber: 10,
            pages: '38–41',
            type: 'lesson',
            title: 'Talking about your job',
            titleVi: 'Nói về nghề nghiệp & Nơi làm việc',
            newLanguage: 'Using “I am” for your job; “work in / on / with”',
            vocabularyTopic: 'Jobs and workplaces',
            newSkill: 'Describing your job',
            theory: {
                summaryVi: 'Dùng "to be + a/an + nghề nghiệp" (không dùng a/an với số nhiều). Dùng "work in" cho hầu hết địa điểm, "work on" cho nông trại/công trường, và "work with" cho đối tượng làm việc cùng.',
                keyPoints: [
                    {
                        heading: 'Using “a” and “an” with jobs (Mạo từ a/an)',
                        ruleVi: 'Dùng "a" trước phụ âm (a doctor), dùng "an" trước nguyên âm a, e, i, o, u (an engineer, an artist). Số nhiều KHÔNG dùng a/an.',
                        examples: [
                            { en: 'I am a teacher.', vi: 'Tôi là giáo viên.' },
                            { en: 'She is an engineer.', vi: 'Cô ấy là kỹ sư.' },
                            { en: 'They are doctors. (không có a/an)', vi: 'Họ là bác sĩ.' }
                        ]
                    },
                    {
                        heading: '“Work in”, “Work on”, “Work with”',
                        ruleVi: '"work in" + tòa nhà/văn phòng/bệnh viện; "work on" + farm / construction site; "work with" + người/động vật/máy tính.',
                        examples: [
                            { en: 'I work in a hospital.', vi: 'Tôi làm việc trong bệnh viện.' },
                            { en: 'He works on a farm.', vi: 'Anh ấy làm việc ở nông trại.' },
                            { en: 'She works with children.', vi: 'Cô ấy làm việc với trẻ em.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'hospital / office', meaningVi: 'bệnh viện / văn phòng', example: 'I work in an office.' },
                    { word: 'farm / construction site', meaningVi: 'nông trại / công trường', example: 'They work on a construction site.' },
                    { word: 'inside / outside', meaningVi: 'trong nhà / ngoài trời', example: 'A farmer works outside.' }
                ]
            },
            exercises: [
                {
                    id: 'u10-q1',
                    type: 'fill',
                    sectionTitle: 'Fill in "a" or "an"',
                    prompt: 'He is ________ actor.',
                    placeholder: 'an',
                    answers: ['an'],
                    explanationVi: '"actor" bắt đầu bằng nguyên âm "a" → dùng "an".'
                },
                {
                    id: 'u10-q2',
                    type: 'fill',
                    sectionTitle: 'Fill in "a" or "an"',
                    prompt: 'She is ________ nurse.',
                    placeholder: 'a',
                    answers: ['a'],
                    explanationVi: '"nurse" bắt đầu bằng phụ âm "n" → dùng "a".'
                },
                {
                    id: 'u10-q3',
                    type: 'choice',
                    sectionTitle: 'Work in vs Work on',
                    prompt: 'Chọn giới từ đúng: "My uncle works ________ a farm."',
                    options: ['on', 'in', 'with', 'at'],
                    answer: 'on',
                    explanationVi: 'Với nông trại (a farm) và công trường (a construction site), dùng "work on".'
                },
                {
                    id: 'u10-q4',
                    type: 'choice',
                    sectionTitle: 'Work in vs Work with',
                    prompt: 'Chọn câu ĐÚNG:',
                    options: [
                        'They are teachers. They work in a school.',
                        'They are a teachers. They work in a school.',
                        'They are teachers. They work on a school.',
                        'They is teachers. They work with a school.'
                    ],
                    answer: 'They are teachers. They work in a school.',
                    explanationVi: 'Số nhiều "teachers" không dùng "a"; địa điểm "a school" dùng "work in".'
                },
                {
                    id: 'u10-q5',
                    type: 'fill',
                    sectionTitle: 'Complete with "in", "on", or "with"',
                    prompt: 'A vet works ________ animals.',
                    placeholder: 'with',
                    answers: ['with'],
                    explanationVi: 'Làm việc với đối tượng/động vật → dùng "work with".'
                }
            ]
        },
        {
            id: 'efe-unit-11',
            unitNumber: 11,
            pages: '42–43',
            type: 'lesson',
            title: 'Telling the time',
            titleVi: 'Cách nói giờ trong tiếng Anh',
            newLanguage: 'Times of day',
            vocabularyTopic: 'Words for time',
            newSkill: 'Saying what the time is',
            theory: {
                summaryVi: 'Có 2 cách nói giờ: đọc thẳng giờ + phút (three fifteen) hoặc nói phút trước với "past" (hơn) và "to" (kém).',
                keyPoints: [
                    {
                        heading: 'Asking and telling the time (Hỏi và trả lời giờ)',
                        ruleVi: 'Dùng động từ "to be" ("It is..."). Giờ chẵn dùng "o’clock". 15 phút dùng "(a) quarter past/to", 30 phút dùng "half past".',
                        examples: [
                            { en: 'What time is it? — It is three o’clock. (3:00)', vi: 'Mấy giờ rồi? — Bây giờ là 3 giờ đúng.' },
                            { en: 'It is quarter past four. / It’s four fifteen. (4:15)', vi: '4 giờ 15 phút.' },
                            { en: 'It is half past six. / It’s six thirty. (6:30)', vi: '6 giờ 30 phút (6 giờ rưỡi).' },
                            { en: 'It is quarter to nine. / It’s eight forty-five. (8:45)', vi: '9 giờ kém 15 phút.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: "o'clock", meaningVi: 'giờ đúng', example: "It's seven o'clock." },
                    { word: 'quarter past', meaningVi: 'hơn 15 phút', example: "It's quarter past ten. (10:15)" },
                    { word: 'half past', meaningVi: 'rưỡi (hơn 30 phút)', example: "It's half past two. (2:30)" },
                    { word: 'quarter to', meaningVi: 'kém 15 phút', example: "It's quarter to five. (4:45)" },
                    { word: 'noon / midnight', meaningVi: '12 giờ trưa / 12 giờ đêm', example: 'We eat lunch at noon.' }
                ]
            },
            exercises: [
                {
                    id: 'u11-q1',
                    type: 'choice',
                    sectionTitle: 'Match the clock to the time phrase',
                    prompt: '7:30 đọc là:',
                    options: [
                        'half past seven',
                        'quarter past seven',
                        'half to seven',
                        'seven o’clock'
                    ],
                    answer: 'half past seven',
                    explanationVi: '30 phút = "half past" → 7:30 là "half past seven".'
                },
                {
                    id: 'u11-q2',
                    type: 'choice',
                    sectionTitle: 'Match the clock to the time phrase',
                    prompt: '3:45 (4 giờ kém 15) đọc là:',
                    options: [
                        'quarter to four',
                        'quarter past four',
                        'quarter to three',
                        'half past three'
                    ],
                    answer: 'quarter to four',
                    explanationVi: '3:45 là 4 giờ kém 15 → "quarter to four".'
                },
                {
                    id: 'u11-q3',
                    type: 'fill',
                    sectionTitle: 'Write the time in figures (e.g. 5:15)',
                    prompt: 'quarter past nine → ________',
                    placeholder: '9:15',
                    answers: ['9:15', '09:15'],
                    explanationVi: 'quarter past nine = 9 giờ hơn 15 phút = 9:15.'
                },
                {
                    id: 'u11-q4',
                    type: 'fill',
                    sectionTitle: 'Write the time in figures (e.g. 5:15)',
                    prompt: 'ten to six → ________',
                    placeholder: '5:50',
                    answers: ['5:50', '05:50'],
                    explanationVi: 'ten to six = 6 giờ kém 10 phút = 5:50.'
                }
            ]
        },
        {
            id: 'efe-unit-12',
            unitNumber: 12,
            pages: '44–45',
            type: 'vocabulary',
            title: 'Vocabulary: Daily routines',
            titleVi: 'Từ vựng: Thói quen hằng ngày',
            newLanguage: 'Daily routine verbs and times of day',
            vocabularyTopic: 'Daily routines',
            newSkill: 'Naming everyday activities',
            theory: {
                summaryVi: 'Các cụm động từ chỉ hoạt động sinh hoạt hằng ngày từ sáng đến tối và các buổi trong ngày.',
                keyPoints: [
                    {
                        heading: 'Morning to Night (Từ sáng đến tối)',
                        ruleVi: 'Ghi nhớ cụm động từ cố định (collocations) và giới từ đi kèm buổi trong ngày (in the morning/afternoon/evening, at night).',
                        examples: [
                            { en: 'wake up / get up / take a shower', vi: 'thức giấc / ra khỏi giường / tắm vòi sen' },
                            { en: 'have breakfast / go to work / start work', vi: 'ăn sáng / đi làm / bắt đầu làm việc' },
                            { en: 'finish work / have dinner / go to bed', vi: 'tan làm / ăn tối / đi ngủ' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'wake up / get up', meaningVi: 'tỉnh giấc / thức dậy', example: 'I wake up at 6:30.' },
                    { word: 'take a shower', meaningVi: 'tắm', example: 'He takes a shower in the morning.' },
                    { word: 'have breakfast / lunch / dinner', meaningVi: 'ăn sáng / trưa / tối', example: 'We have dinner at 7:00.' },
                    { word: 'go to work / go home', meaningVi: 'đi làm / về nhà', example: 'She goes home at 5:30.' },
                    { word: 'go to bed', meaningVi: 'đi ngủ', example: 'I go to bed at 11:00.' }
                ]
            },
            exercises: [
                {
                    id: 'u12-q1',
                    type: 'choice',
                    sectionTitle: 'Daily routines',
                    prompt: 'Buổi sáng khi mới mở mắt, bạn làm gì đầu tiên?',
                    options: ['wake up', 'go to bed', 'have dinner', 'finish work'],
                    answer: 'wake up',
                    explanationVi: '"wake up" là tỉnh giấc.'
                },
                {
                    id: 'u12-q2',
                    type: 'choice',
                    sectionTitle: 'Times of the day',
                    prompt: 'Chọn giới từ đúng: "I drink coffee ________ the morning."',
                    options: ['in', 'on', 'at', 'to'],
                    answer: 'in',
                    explanationVi: 'Dùng "in the morning / in the afternoon / in the evening", nhưng dùng "at night".'
                },
                {
                    id: 'u12-q3',
                    type: 'fill',
                    sectionTitle: 'Complete the routine phrase',
                    prompt: 'I ________ to bed at 10:30 p.m.',
                    placeholder: 'go',
                    answers: ['go'],
                    explanationVi: 'Cụm cố định: "go to bed" (đi ngủ).'
                },
                {
                    id: 'u12-q4',
                    type: 'fill',
                    sectionTitle: 'Complete the routine phrase',
                    prompt: 'She ________ a shower before breakfast.',
                    placeholder: 'takes',
                    answers: ['takes', 'has'],
                    explanationVi: '"take a shower" (hoặc "have a shower"), chia ngôi thứ 3 số ít là "takes".'
                }
            ]
        },
        {
            id: 'efe-unit-13',
            unitNumber: 13,
            pages: '46–49',
            type: 'lesson',
            title: 'Describing your day',
            titleVi: 'Thì Hiện tại đơn (Present Simple)',
            newLanguage: 'The present simple; “-s” and “-es” endings',
            vocabularyTopic: 'Routine activities',
            newSkill: 'Talking about your daily routine',
            theory: {
                summaryVi: 'Dùng thì Hiện tại đơn để nói về các việc lặp đi lặp lại hằng ngày. Với I/you/we/they dùng động từ nguyên mẫu; với he/she/it phải thêm -s hoặc -es.',
                keyPoints: [
                    {
                        heading: 'How to form the Present Simple (Cấu trúc Hiện tại đơn)',
                        ruleVi: 'I / You / We / They + V (nguyên mẫu). He / She / It + V-s / V-es.',
                        examples: [
                            { en: 'I eat lunch at 12:30.', vi: 'Tôi ăn trưa lúc 12:30.' },
                            { en: 'He eats lunch at 1:00.', vi: 'Anh ấy ăn trưa lúc 1:00.' },
                            { en: 'She gets up at 7 a.m.', vi: 'Cô ấy thức dậy lúc 7 giờ sáng.' }
                        ]
                    },
                    {
                        heading: '“-s” and “-es” endings (Quy tắc thêm -s / -es)',
                        ruleVi: 'Động từ kết thúc bằng -sh, -ch, -o, -ss, -x, -z thêm -es (washes, watches, goes). Chú ý: have → has.',
                        examples: [
                            { en: 'watch → watches | wash → washes', vi: 'xem / rửa' },
                            { en: 'go → goes | do → does', vi: 'đi / làm' },
                            { en: 'have → has', vi: 'có (bất quy tắc)' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'eat / eats', meaningVi: 'ăn', example: 'She eats breakfast at 7:00.' },
                    { word: 'watch / watches', meaningVi: 'xem (TV)', example: 'He watches TV in the evening.' },
                    { word: 'go / goes', meaningVi: 'đi', example: 'Tom goes to work by bus.' },
                    { word: 'have / has', meaningVi: 'có / dùng bữa', example: 'She has lunch at noon.' }
                ]
            },
            exercises: [
                {
                    id: 'u13-q1',
                    type: 'fill',
                    sectionTitle: 'Put the verb in the correct form',
                    prompt: 'Joan ________ (start) work at 9:00 a.m.',
                    placeholder: 'starts',
                    answers: ['starts'],
                    explanationVi: 'Chủ ngữ "Joan" (ngôi thứ 3 số ít = she) → thêm "-s": "starts".'
                },
                {
                    id: 'u13-q2',
                    type: 'fill',
                    sectionTitle: 'Put the verb in the correct form',
                    prompt: 'He ________ (watch) TV after dinner.',
                    placeholder: 'watches',
                    answers: ['watches'],
                    explanationVi: 'Động từ tận cùng bằng "-ch" thêm "-es": "watches".'
                },
                {
                    id: 'u13-q3',
                    type: 'fill',
                    sectionTitle: 'Put the verb in the correct form',
                    prompt: 'My sister ________ (go) to school by bike.',
                    placeholder: 'goes',
                    answers: ['goes'],
                    explanationVi: '"go" thêm "-es" → "goes".'
                },
                {
                    id: 'u13-q4',
                    type: 'choice',
                    sectionTitle: 'Cross out the incorrect word (Chọn câu đúng)',
                    prompt: 'Chọn câu đúng ngữ pháp:',
                    options: [
                        'They have breakfast at 7:30.',
                        'They has breakfast at 7:30.',
                        'She have breakfast at 7:30.',
                        'He eat breakfast at 7:30.'
                    ],
                    answer: 'They have breakfast at 7:30.',
                    explanationVi: '"They" đi với "have"; còn "he/she" phải dùng "has" hoặc "eats".'
                },
                {
                    id: 'u13-q5',
                    type: 'fill',
                    sectionTitle: 'Correct the error',
                    prompt: 'Sửa lỗi: "Tom wash his face at 6 a.m." → Tom ________ his face at 6 a.m.',
                    placeholder: 'washes',
                    answers: ['washes'],
                    explanationVi: '"wash" tận cùng bằng "-sh" → thêm "-es": "washes".'
                }
            ]
        },
        {
            id: 'efe-unit-14',
            unitNumber: 14,
            pages: '50–53',
            type: 'lesson',
            title: 'Describing your week',
            titleVi: 'Các ngày trong tuần & Cụm từ tần suất',
            newLanguage: 'Days and prepositions; frequency phrases',
            vocabularyTopic: 'Days of the week & activities',
            newSkill: 'Talking about your weekly routine',
            theory: {
                summaryVi: 'Dùng "on" trước thứ trong tuần, "from... to..." để chỉ khoảng thời gian từ thứ mấy đến thứ mấy, và đặt cụm từ tần suất (every day, once a week, twice a month) ở cuối câu.',
                keyPoints: [
                    {
                        heading: 'Prepositions and days of the week (Giới từ với thứ)',
                        ruleVi: 'Dùng "on + Thứ" (on Monday) hoặc "on + Thứ-s" (on Mondays = vào mỗi thứ Hai). US dùng "on the weekend", UK dùng "at the weekend".',
                        examples: [
                            { en: 'I go to the gym on Tuesdays.', vi: 'Tôi đi tập gym vào các ngày thứ Ba.' },
                            { en: 'He works from Monday to Friday.', vi: 'Anh ấy làm việc từ thứ Hai đến thứ Sáu.' },
                            { en: 'We relax on the weekend. (US) / at the weekend. (UK)', vi: 'Chúng tôi thư giãn vào cuối tuần.' }
                        ]
                    },
                    {
                        heading: 'Frequency phrases (Cụm từ chỉ tần suất)',
                        ruleVi: 'Cụm từ tần suất (every day, once a week, three times a year) thường đặt ở CUỐI câu.',
                        examples: [
                            { en: 'I play tennis twice a week.', vi: 'Tôi chơi quần vợt 2 lần một tuần.' },
                            { en: 'She calls her parents every day.', vi: 'Cô ấy gọi cho bố mẹ mỗi ngày.' }
                        ]
                    }
                ],
                vocabList: [
                    { word: 'Monday – Sunday', meaningVi: 'Thứ Hai – Chủ Nhật (luôn viết hoa)', example: 'My English class is on Wednesday.' },
                    { word: 'from ... to ...', meaningVi: 'từ ... đến ...', example: 'The shop is open from Monday to Saturday.' },
                    { word: 'every day', meaningVi: 'mỗi ngày', example: 'I read English every day.' },
                    { word: 'once / twice a week', meaningVi: 'một lần / hai lần một tuần', example: 'We swim once a week.' }
                ]
            },
            exercises: [
                {
                    id: 'u14-q1',
                    type: 'fill',
                    sectionTitle: 'Prepositions with days',
                    prompt: 'I play football ________ Saturdays.',
                    placeholder: 'on',
                    answers: ['on'],
                    explanationVi: 'Trước thứ trong tuần luôn dùng giới từ "on".'
                },
                {
                    id: 'u14-q2',
                    type: 'fill',
                    sectionTitle: 'Prepositions with days',
                    prompt: 'She works ________ Monday to Friday.',
                    placeholder: 'from',
                    answers: ['from'],
                    explanationVi: 'Cấu trúc "from [day] to [day]" (từ ... đến ...).'
                },
                {
                    id: 'u14-q3',
                    type: 'choice',
                    sectionTitle: 'Word order with frequency phrases',
                    prompt: 'Chọn câu có vị trí cụm từ tần suất ĐÚNG:',
                    options: [
                        'He goes swimming twice a week.',
                        'He twice a week goes swimming.',
                        'Twice a week goes he swimming.',
                        'He goes twice a week swimming.'
                    ],
                    answer: 'He goes swimming twice a week.',
                    explanationVi: 'Cụm từ tần suất ("twice a week", "every day") thường đứng ở cuối câu.'
                },
                {
                    id: 'u14-q4',
                    type: 'choice',
                    sectionTitle: 'Days of the week',
                    prompt: 'Thứ Tư trong tiếng Anh viết đúng là:',
                    options: ['Wednesday', 'Wensday', 'Wedensday', 'Wendsday'],
                    answer: 'Wednesday',
                    explanationVi: 'Thứ Tư viết chuẩn là "Wednesday" (chữ "d" đầu tiên bị câm khi đọc).'
                },
                {
                    id: 'u14-q5',
                    type: 'fill',
                    sectionTitle: 'Complete the sentence',
                    prompt: 'I practice English ________ day (mỗi ngày).',
                    placeholder: 'every',
                    answers: ['every'],
                    explanationVi: '"every day" = mỗi ngày.'
                }
            ]
        }
    ]);

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        })[ch]);
    }

    function normalizeAnswer(value) {
        return String(value == null ? '' : value)
            .trim()
            .replace(/[’‘]/g, "'")
            .replace(/\s+/g, ' ')
            .toLowerCase();
    }

    function checkQuestionAnswer(question, userValue) {
        if (!question) return false;
        const normalizedUser = normalizeAnswer(userValue);
        if (!normalizedUser) return false;
        if (question.type === 'choice') {
            return normalizedUser === normalizeAnswer(question.answer);
        }
        const accepted = Array.isArray(question.answers) ? question.answers : [question.answer];
        return accepted.some(ans => normalizeAnswer(ans) === normalizedUser);
    }

    function gradeUnit(unitId, userAnswers = {}) {
        const unit = EFE_UNITS.find(u => u.id === unitId);
        if (!unit) return { unitId, total: 0, correct: 0, pct: 0, details: [] };
        const details = unit.exercises.map(q => {
            const userAnswer = userAnswers[q.id] || '';
            const isCorrect = checkQuestionAnswer(q, userAnswer);
            const expected = q.type === 'choice'
                ? q.answer
                : (Array.isArray(q.answers) ? q.answers[0] : q.answer);
            return {
                id: q.id,
                userAnswer,
                expected,
                isCorrect,
                explanationVi: q.explanationVi || ''
            };
        });
        const total = details.length;
        const correct = details.filter(d => d.isCorrect).length;
        const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
        return { unitId, total, correct, pct, details };
    }

    function loadProgress() {
        try {
            const raw = root && root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : null;
            const parsed = raw ? JSON.parse(raw) : {};
            return parsed && typeof parsed === 'object' ? parsed : {};
        } catch (err) {
            return {};
        }
    }

    function saveUnitProgress(unitId, result) {
        try {
            if (!root || !root.localStorage) return;
            const current = loadProgress();
            const prev = current[unitId];
            current[unitId] = {
                bestPct: Math.max(prev?.bestPct || 0, result.pct),
                lastPct: result.pct,
                correct: result.correct,
                total: result.total,
                completed: result.pct >= 60 || Boolean(prev?.completed),
                updatedAt: Date.now()
            };
            root.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
        } catch (err) {
            console.warn('Could not save EFE progress:', err);
        }
    }

    function speakText(text) {
        if (!root || !root.speechSynthesis || typeof root.SpeechSynthesisUtterance !== 'function') return;
        try {
            root.speechSynthesis.cancel();
            const utter = new root.SpeechSynthesisUtterance(String(text || ''));
            utter.lang = 'en-US';
            utter.rate = 0.92;
            root.speechSynthesis.speak(utter);
        } catch (err) {
            console.warn('Speech synthesis unavailable:', err);
        }
    }

    function buildTestBankEntry(unit) {
        const theoryLines = [];
        theoryLines.push(`📘 ${unit.title} (${unit.titleVi}) — Pages ${unit.pages}`);
        theoryLines.push(unit.theory.summaryVi);
        unit.theory.keyPoints.forEach(kp => {
            theoryLines.push(`\n▸ ${kp.heading}`);
            theoryLines.push(kp.ruleVi);
            kp.examples.forEach(ex => theoryLines.push(`  • ${ex.en} (${ex.vi})`));
        });
        if (unit.theory.vocabList && unit.theory.vocabList.length) {
            theoryLines.push('\n▸ Vocabulary:');
            unit.theory.vocabList.forEach(v => theoryLines.push(`  • ${v.word}: ${v.meaningVi} — ${v.example}`));
        }

        const questions = unit.exercises.map((q, idx) => {
            const qNum = idx + 1;
            if (q.type === 'choice') {
                return {
                    blockId: `${unit.id}_q${qNum}`,
                    type: 'multiple_choice',
                    ids: [qNum],
                    instruction: q.sectionTitle || 'Choose the correct answer.',
                    text: q.prompt,
                    options: q.options || [],
                    correctAnswers: { [qNum]: q.answer },
                    explanation: q.explanationVi || ''
                };
            }
            const promptWithBlank = q.prompt.includes('________')
                ? q.prompt.replace('________', `{blank:${qNum}}`)
                : `${q.prompt} {blank:${qNum}}`;
            const accepted = Array.isArray(q.answers) ? q.answers.join('/') : (q.answer || '');
            return {
                blockId: `${unit.id}_q${qNum}`,
                type: 'fill_blanks',
                ids: [qNum],
                instruction: q.sectionTitle || 'Fill in the blank.',
                text: promptWithBlank,
                correctAnswers: { [qNum]: accepted },
                explanation: q.explanationVi || ''
            };
        });

        return {
            id: `t_${unit.id}`,
            title: `EFE Unit ${String(unit.unitNumber).padStart(2, '0')}: ${unit.title}`,
            module: 'english-for-everyone',
            topics: ['English for Everyone', `Unit ${unit.unitNumber}`, 'Beginner'],
            difficulty: '1.0',
            status: 'approved',
            parts: [
                {
                    title: `Unit ${String(unit.unitNumber).padStart(2, '0')} · ${unit.title} (${unit.titleVi})`,
                    text: theoryLines.join('\n'),
                    questions
                }
            ],
            vocab: (unit.theory.vocabList || []).map(v => ({ term: v.word, def: v.meaningVi })),
            grammar: unit.theory.keyPoints.map(kp => ({ rule: kp.heading, desc: kp.ruleVi }))
        };
    }

    let activeUnitId = EFE_UNITS[0].id;
    let activeTab = 'theory';
    let lastGradeResult = null;

    function getContainer(containerId) {
        if (!root || !root.document) return null;
        return root.document.getElementById(containerId || 'student-efe-root');
    }

    function renderHub(containerId) {
        const container = getContainer(containerId);
        if (!container) return;

        const progress = loadProgress();
        const completedCount = EFE_UNITS.filter(u => progress[u.id]?.completed).length;
        const unit = EFE_UNITS.find(u => u.id === activeUnitId) || EFE_UNITS[0];
        const unitProg = progress[unit.id];

        const unitListHtml = EFE_UNITS.map(u => {
            const p = progress[u.id];
            const isActive = u.id === unit.id;
            const badge = p?.completed
                ? `<span class="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-black text-emerald-800">✓ ${p.bestPct}%</span>`
                : p
                    ? `<span class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-black text-amber-800">${p.bestPct}%</span>`
                    : `<span class="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">p.${u.pages}</span>`;
            return `
              <button type="button" data-efe-select-unit="${esc(u.id)}" class="w-full text-left rounded-xl border p-3 transition ${isActive ? 'border-emerald-500 bg-emerald-50 shadow-sm' : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/40'}">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-emerald-700' : 'text-slate-400'}">Unit ${String(u.unitNumber).padStart(2, '0')} · ${u.type === 'vocabulary' ? 'Vocab' : 'Lesson'}</span>
                  ${badge}
                </div>
                <div class="mt-1 text-sm font-black text-slate-900 leading-snug">${esc(u.title)}</div>
                <div class="text-xs font-medium text-slate-500">${esc(u.titleVi)}</div>
              </button>`;
        }).join('');

        const theoryHtml = `
          <div class="space-y-5">
            <div class="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 sm:p-5">
              <div class="text-[11px] font-black uppercase tracking-widest text-emerald-700">Tóm tắt trọng tâm</div>
              <p class="mt-1.5 text-sm leading-relaxed text-slate-700 font-medium">${esc(unit.theory.summaryVi)}</p>
              <div class="mt-3 flex flex-wrap gap-2 text-xs">
                <span class="rounded-lg bg-white border border-emerald-200 px-2.5 py-1 font-bold text-emerald-900">Ngữ pháp: ${esc(unit.newLanguage)}</span>
                <span class="rounded-lg bg-white border border-emerald-200 px-2.5 py-1 font-bold text-emerald-900">Từ vựng: ${esc(unit.vocabularyTopic)}</span>
              </div>
            </div>

            ${unit.theory.keyPoints.map(kp => `
              <div class="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                <h4 class="text-base font-black text-slate-900">${esc(kp.heading)}</h4>
                <p class="mt-1 text-sm text-slate-600">${esc(kp.ruleVi)}</p>
                <div class="mt-3 space-y-2">
                  ${kp.examples.map(ex => `
                    <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 border border-slate-100 px-3.5 py-2.5">
                      <div>
                        <span class="text-sm font-bold text-slate-900">${esc(ex.en)}</span>
                        <span class="block sm:inline sm:ml-2 text-xs text-slate-500">— ${esc(ex.vi)}</span>
                      </div>
                      <button type="button" data-efe-speak="${esc(ex.en)}" class="shrink-0 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 px-2.5 py-1 text-xs font-bold text-slate-700 transition" title="Nghe phát âm">🔊 Nghe</button>
                    </div>
                  `).join('')}
                </div>
              </div>
            `).join('')}

            ${unit.theory.vocabList && unit.theory.vocabList.length ? `
              <div class="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-sm">
                <h4 class="text-base font-black text-slate-900 mb-3">📚 Từ vựng cốt lõi (Vocabulary)</h4>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  ${unit.theory.vocabList.map(v => `
                    <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between gap-2">
                      <div class="flex items-start justify-between gap-2">
                        <div>
                          <div class="text-sm font-black text-emerald-900">${esc(v.word)}</div>
                          <div class="text-xs font-semibold text-slate-600">${esc(v.meaningVi)}</div>
                        </div>
                        <button type="button" data-efe-speak="${esc(v.example || v.word)}" class="shrink-0 rounded-lg bg-white border border-slate-200 hover:border-emerald-400 px-2 py-1 text-xs font-bold text-slate-600 transition">🔊</button>
                      </div>
                      <div class="text-xs text-slate-500 italic">"${esc(v.example)}"</div>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}

            <div class="flex justify-end">
              <button type="button" data-efe-tab="exercises" class="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 text-sm font-black shadow-sm transition">Làm bài tập Unit ${String(unit.unitNumber).padStart(2, '0')} &rarr;</button>
            </div>
          </div>
        `;

        const resultMap = new Map((lastGradeResult && lastGradeResult.unitId === unit.id ? lastGradeResult.details : []).map(d => [d.id, d]));
        const exercisesHtml = `
          <form id="efe-exercise-form" data-efe-unit="${esc(unit.id)}" class="space-y-4">
            ${lastGradeResult && lastGradeResult.unitId === unit.id ? `
              <div class="rounded-2xl border ${lastGradeResult.pct >= 60 ? 'border-emerald-300 bg-emerald-50 text-emerald-950' : 'border-amber-300 bg-amber-50 text-amber-950'} p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div class="text-xs font-black uppercase tracking-widest">Kết quả bài làm</div>
                  <div class="text-xl font-black mt-0.5">Đúng ${lastGradeResult.correct}/${lastGradeResult.total} câu (${lastGradeResult.pct}%)</div>
                </div>
                <button type="button" data-efe-reset="${esc(unit.id)}" class="rounded-xl bg-white border border-slate-300 px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-100 transition">↻ Làm lại</button>
              </div>
            ` : ''}

            ${unit.exercises.map((q, idx) => {
                const detail = resultMap.get(q.id);
                const borderCls = !detail
                    ? 'border-slate-200 bg-white'
                    : detail.isCorrect
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-rose-400 bg-rose-50/40';
                return `
                  <div class="rounded-2xl border ${borderCls} p-4 sm:p-5 shadow-sm">
                    <div class="flex items-center justify-between gap-2 mb-2">
                      <span class="text-[11px] font-black uppercase tracking-widest text-emerald-700">Câu ${idx + 1} · ${esc(q.sectionTitle)}</span>
                      ${detail ? `<span class="text-xs font-black ${detail.isCorrect ? 'text-emerald-700' : 'text-rose-700'}">${detail.isCorrect ? '✓ Chính xác' : `✗ Đáp án: ${esc(detail.expected)}`}</span>` : ''}
                    </div>
                    <p class="text-sm sm:text-base font-bold text-slate-900 mb-3">${esc(q.prompt)}</p>
                    ${q.type === 'choice' ? `
                      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        ${(q.options || []).map(opt => `
                          <label class="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 cursor-pointer hover:border-emerald-400 transition">
                            <input type="radio" name="efe_q_${esc(q.id)}" value="${esc(opt)}" ${detail && detail.userAnswer === opt ? 'checked' : ''} class="text-emerald-600 focus:ring-emerald-500">
                            <span>${esc(opt)}</span>
                          </label>
                        `).join('')}
                      </div>
                    ` : `
                      <input type="text" name="efe_q_${esc(q.id)}" value="${detail ? esc(detail.userAnswer) : ''}" placeholder="${esc(q.placeholder || 'Nhập câu trả lời...')}" autocomplete="off" class="w-full sm:max-w-md rounded-xl border-2 border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-500 transition">
                    `}
                    ${detail && detail.explanationVi ? `<p class="mt-2.5 text-xs font-semibold text-slate-600 bg-white/80 rounded-lg px-3 py-2 border border-slate-200">💡 ${esc(detail.explanationVi)}</p>` : ''}
                  </div>
                `;
            }).join('')}

            <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button type="button" data-efe-tab="theory" class="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-4 py-2.5 text-sm font-bold text-slate-700 transition">&larr; Xem lại lý thuyết</button>
              <button type="submit" class="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 text-sm font-black shadow-md transition">✓ Kiểm tra đáp án</button>
            </div>
          </form>
        `;

        const unitIndex = EFE_UNITS.findIndex(u => u.id === unit.id);
        const prevUnit = unitIndex > 0 ? EFE_UNITS[unitIndex - 1] : null;
        const nextUnit = unitIndex < EFE_UNITS.length - 1 ? EFE_UNITS[unitIndex + 1] : null;

        container.innerHTML = `
          <div class="space-y-5">
            <div class="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-4 sm:p-5">
              <div>
                <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-700">English for Everyone · Level 1 Beginner</p>
                <h2 class="mt-1 text-xl sm:text-2xl font-black text-slate-900">📗 Lý thuyết &amp; Bài tập Web (Units 1–14)</h2>
                <p class="mt-1 text-xs sm:text-sm font-medium text-slate-600">Tiến độ hoàn thành: <strong class="text-emerald-800">${completedCount}/${EFE_UNITS.length} Units</strong></p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a href="${BOOK_PDF_URL}" target="_blank" rel="noopener noreferrer" class="rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 px-3.5 py-2 text-xs font-black text-emerald-800 shadow-sm transition">📖 Mở Sách PDF ↗</a>
              </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <aside class="lg:col-span-4 space-y-2 max-h-[680px] overflow-y-auto pr-1">
                ${unitListHtml}
              </aside>
              <div class="lg:col-span-8 space-y-4">
                <div class="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm">
                  <div class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
                    <div>
                      <span class="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-emerald-800">Unit ${String(unit.unitNumber).padStart(2, '0')} · Trang ${esc(unit.pages)}</span>
                      <h3 class="mt-1.5 text-xl sm:text-2xl font-black text-slate-900">${esc(unit.title)}</h3>
                      <p class="text-sm font-semibold text-slate-500">${esc(unit.titleVi)}</p>
                    </div>
                    ${unitProg ? `<div class="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-right"><div class="text-[10px] font-black uppercase text-emerald-700">Điểm cao nhất</div><div class="text-lg font-black text-emerald-900">${unitProg.bestPct}%</div></div>` : ''}
                  </div>

                  <div class="flex gap-2 mb-5">
                    <button type="button" data-efe-tab="theory" class="flex-1 rounded-xl px-4 py-2.5 text-sm font-black transition ${activeTab === 'theory' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">📘 Lý thuyết &amp; Từ vựng</button>
                    <button type="button" data-efe-tab="exercises" class="flex-1 rounded-xl px-4 py-2.5 text-sm font-black transition ${activeTab === 'exercises' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">✏️ Bài tập (${unit.exercises.length} câu)</button>
                  </div>

                  ${activeTab === 'theory' ? theoryHtml : exercisesHtml}

                  <div class="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                    ${prevUnit ? `<button type="button" data-efe-select-unit="${esc(prevUnit.id)}" class="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-black text-slate-700 transition">&larr; Unit ${String(prevUnit.unitNumber).padStart(2, '0')}</button>` : '<span></span>'}
                    ${nextUnit ? `<button type="button" data-efe-select-unit="${esc(nextUnit.id)}" class="rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 px-3.5 py-2 text-xs font-black text-emerald-800 transition">Unit ${String(nextUnit.unitNumber).padStart(2, '0')} &rarr;</button>` : '<span></span>'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
    }

    async function importUnitsToTestBank() {
        if (!root || typeof root.fsSetDoc !== 'function' || typeof root.fsDoc !== 'function' || !root.db) {
            throw new Error('Firestore is not initialized.');
        }
        const existingMap = new Map((Array.isArray(root.TEST_BANK) ? root.TEST_BANK : []).map(t => [t.id, t]));
        let importedCount = 0;
        for (const unit of EFE_UNITS) {
            const testDoc = buildTestBankEntry(unit);
            const existing = existingMap.get(testDoc.id);
            if (!existing || !Array.isArray(existing.topics)) {
                await root.fsSetDoc(root.fsDoc(root.db, root.fPath('tests'), testDoc.id), testDoc);
                if (Array.isArray(root.TEST_BANK)) {
                    const idx = root.TEST_BANK.findIndex(t => t.id === testDoc.id);
                    if (idx >= 0) root.TEST_BANK[idx] = testDoc;
                    else root.TEST_BANK.unshift(testDoc);
                }
                importedCount++;
            }
        }
        if (typeof root.renderTestBank === 'function') root.renderTestBank(true);
        return importedCount;
    }

    if (root && root.document) {
        root.document.addEventListener('click', event => {
            const unitBtn = event.target.closest('[data-efe-select-unit]');
            if (unitBtn) {
                activeUnitId = unitBtn.getAttribute('data-efe-select-unit');
                activeTab = 'theory';
                lastGradeResult = null;
                const rootEl = unitBtn.closest('[data-efe-host]')?.id || 'student-efe-root';
                renderHub(rootEl);
                return;
            }
            const tabBtn = event.target.closest('[data-efe-tab]');
            if (tabBtn) {
                activeTab = tabBtn.getAttribute('data-efe-tab') || 'theory';
                const rootEl = tabBtn.closest('[data-efe-host]')?.id || 'student-efe-root';
                renderHub(rootEl);
                return;
            }
            const speakBtn = event.target.closest('[data-efe-speak]');
            if (speakBtn) {
                speakText(speakBtn.getAttribute('data-efe-speak'));
                return;
            }
            const resetBtn = event.target.closest('[data-efe-reset]');
            if (resetBtn) {
                lastGradeResult = null;
                const rootEl = resetBtn.closest('[data-efe-host]')?.id || 'student-efe-root';
                renderHub(rootEl);
            }
        });

        root.document.addEventListener('submit', event => {
            const form = event.target.closest('#efe-exercise-form');
            if (!form) return;
            event.preventDefault();
            const unitId = form.getAttribute('data-efe-unit');
            const unit = EFE_UNITS.find(u => u.id === unitId);
            if (!unit) return;
            const userAnswers = {};
            unit.exercises.forEach(q => {
                const fieldName = `efe_q_${q.id}`;
                if (q.type === 'choice') {
                    const checked = form.querySelector(`input[name="${fieldName}"]:checked`);
                    userAnswers[q.id] = checked ? checked.value : '';
                } else {
                    const input = form.querySelector(`input[name="${fieldName}"]`);
                    userAnswers[q.id] = input ? input.value : '';
                }
            });
            lastGradeResult = gradeUnit(unitId, userAnswers);
            saveUnitProgress(unitId, lastGradeResult);
            const rootEl = form.closest('[data-efe-host]')?.id || 'student-efe-root';
            renderHub(rootEl);
        });
    }

    if (root) {
        root.openEnglishForEveryoneModal = function (unitId) {
            if (!root.document) return;
            const modal = root.document.getElementById('efe-hub-modal');
            if (!modal) return;
            if (unitId && EFE_UNITS.some(u => u.id === unitId)) {
                activeUnitId = unitId;
                activeTab = 'theory';
                lastGradeResult = null;
            }
            modal.classList.remove('hidden');
            renderHub('efe-modal-root');
        };
    }

    return Object.freeze({
        BOOK_PDF_URL,
        EFE_UNITS,
        checkQuestionAnswer,
        gradeUnit,
        buildTestBankEntry,
        importUnitsToTestBank,
        renderHub
    });
});
