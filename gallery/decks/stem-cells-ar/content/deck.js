// Golden deck — كيف تعمل الخلايا الجذعية؟ (AR, Editorial/biological, RTL)
window.ISHRAHLY_DECK = {
  meta: {
    title: "كيف تعمل الخلايا الجذعية؟",
    subtitle: "رحلة قصيرة من خلية واحدة إلى أنسجة متعددة",
    author: "اشرحلي",
    language: "ar",
    direction: "rtl",
    theme: "editorial",
    palette: "moss-clay",
    typePair: "ibm-plex-arabic",
    rhythm: "editorial",
    motif: "brush",
    motion: "calm",
    cover: "big-type",
    quizMode: "inline",
    audience: "طالب ثانوي؛ لا خلفية متخصصة في الأحياء",
    credit: true,
    version: "1.0.0",
    sources: [
      "https://www.ncbi.nlm.nih.gov/books/NBK223709/",
      "https://medlineplus.gov/stemcells.html",
    ],
  },
  slides: [
    {
      id: "cover",
      type: "cover",
      layout: "big-type",
      eyebrow: "درس في علم الأحياء",
      title: "كيف تعمل الخلايا الجذعية؟",
      subtitle: "رحلة قصيرة من خلية واحدة إلى أنسجة متعددة في الجسم.",
    },
    {
      id: "hook",
      type: "statement",
      layout: "left",
      eyebrow: "الفكرة في سطر",
      title: "خلية قادرة على أن تجدد نفسها… وأن تتحول إلى غيرها",
      body: "الخلية الجذعية ليست نوعًا واحدًا من الخلايا؛ إنها قدرة: أن تنسخ نفسها، وأن تتحول عند الحاجة إلى خلية متخصصة تؤدي وظيفة محددة.",
      quiz: {
        question: "ما القدرة الأساسية للخلية الجذعية؟",
        options: ["الانقسام بلا حدود وأي حدود", "التجدد الذاتي والتحول لخلايا متخصصة", "علاج أي مرض يصيب الجسم", "إنتاج خلايا الدم فقط"],
        correct: 1,
        explanation: "قدرتان معًا: أن تنتج خلية جذعية مثلها فلا تنفد، وأن تتحول إلى خلية متخصصة عند الحاجة.",
        concept: "التجدد والتحول",
      },
    },
    {
      id: "what",
      type: "concept",
      layout: "split-right",
      eyebrow: "المفهوم الأساسي",
      title: "الخلايا الجذعية خلايا غير متخصصة",
      body: "تستطيع الخلية الجذعية الانقسام بطريقتين: مرة لتنتج خلية جذعية جديدة تحفظ قدرتها، ومرة لتنتج خلية متخصصة تؤدي وظيفة محددة في الجسم.",
      visual: {
        type: "layers",
        items: [
          { label: "التجدد الذاتي", detail: "تنتج خلية جذعية مماثلة لنفسها" },
          { label: "التمايز", detail: "تتحول إلى خلية متخصصة" },
          { label: "التنوع", detail: "تتخصص بحسب إشارات البيئة المحيطة" },
        ],
      },
      sources: ["https://www.ncbi.nlm.nih.gov/books/NBK223709/"],
      quiz: {
        question: "عندما تنقسم الخلية الجذعية دون أن تفقد قدرتها، فهذا يعني…",
        options: ["أنها تحولت لخلية متخصصة", "أنها جددت نفسها", "أنها توقفت عن العمل", "أنها أصبحت خلية دم"],
        correct: 1,
        explanation: "التجدد الذاتي يعني إنتاج خلية جذعية جديدة، فيبقى مخزون الخلايا الجذعية موجودًا.",
        concept: "التجدد الذاتي",
      },
    },
    {
      id: "types",
      type: "compare",
      layout: "two-column",
      eyebrow: "أنواعها",
      title: "قدرتها تحدد نوعها",
      body: "ليست كل الخلايا الجذعية متساوية؛ الفرق الأهم بينها هو مدى تحولها.",
      visual: {
        type: "compare",
        left: { title: "جنينية شاملة القدرة", items: ["تتكون منها جميع أنسجة الجسم تقريبًا", "توجد في المراحل الجنينية الأولى"] },
        right: { title: "بالغة متعددة القدرة", items: ["توجد في أنسجة الجسم بعد الولادة", "تتجدد غالبًا داخل نسيج واحد"] },
        criteria: ["المصدر", "مدى التحول"],
      },
      sources: ["https://www.ncbi.nlm.nih.gov/books/NBK223709/"],
      quiz: {
        question: "ما الفرق الجوهري بين الخلية الجذعية الجنينية والبالغة؟",
        options: ["مكان وجودها فقط", "مدى ما تستطيع التحول إليه", "سرعة انقسامها", "حجمها داخل الجسم"],
        correct: 1,
        explanation: "الجنينية شاملة القدرة تقريبًا، أما البالغة فمتعددة القدرة: تتحول غالبًا داخل نسيجها الأصلي.",
        concept: "مدى القدرة",
      },
    },
    {
      id: "mechanism",
      type: "flow",
      layout: "horizontal",
      eyebrow: "كيف تعمل",
      title: "البيئة المحيطة هي من يقرر",
      body: "تنام الخلية الجذعية غالبًا ساكنة، حتى تصلها إشارة من بيئتها فتبدأ العمل:",
      visual: {
        type: "flow",
        direction: "rtl",
        items: ["خلية جذعية ساكنة", "إشارة من البيئة المحيطة", "انقسام وتجدد", "تحول إلى خلية متخصصة"],
      },
      sources: ["https://medlineplus.gov/stemcells.html"],
      quiz: {
        question: "ما الذي يقرر في الغالب ماذا ستصبح الخلية الجذعية؟",
        options: ["عمر الخلية وحده", "إشارات البيئة المحيطة بها", "حجم الخلية الأصلي", "نوع الغذاء الذي تتناوله"],
        correct: 1,
        explanation: "يسمى محيط الخلية البيئة الدقيقة؛ إشاراته الكيميائية والفيزيائية توجه الانقسام والتحول.",
        concept: "إشارات البيئة",
      },
    },
    {
      id: "example",
      type: "concept",
      layout: "split-left",
      eyebrow: "مثال من جسمك",
      title: "دمك يتجدد كل يوم من خلايا جذعية",
      body: "في نخاع العظم توجد خلايا جذعية دموية تنتج باستمرار خلايا الدم الحمراء التي تحمل الأكسجين، وخلايا الدم البيضاء التي تدافع عن الجسم، والصفائح التي تساعد على التجلط.",
      visual: {
        type: "diagram",
        markup:
          '<svg viewBox="0 0 520 300" role="img" aria-label="خلية جذعية دموية تنتج ثلاثة أنواع من خلايا الدم" xmlns="http://www.w3.org/2000/svg">' +
          '<circle cx="90" cy="150" r="52" fill="none" stroke="currentColor" stroke-width="2"/>' +
          '<text x="90" y="146" text-anchor="middle" font-size="16" fill="currentColor">جذعية</text>' +
          '<text x="90" y="168" text-anchor="middle" font-size="16" fill="currentColor">دموية</text>' +
          '<line x1="142" y1="110" x2="296" y2="60" stroke="currentColor" stroke-width="2"/>' +
          '<line x1="142" y1="150" x2="296" y2="150" stroke="currentColor" stroke-width="2"/>' +
          '<line x1="142" y1="190" x2="296" y2="240" stroke="currentColor" stroke-width="2"/>' +
          '<circle cx="330" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="2"/>' +
          '<text x="330" y="66" text-anchor="middle" font-size="15" fill="currentColor">حمراء</text>' +
          '<circle cx="330" cy="150" r="34" fill="none" stroke="currentColor" stroke-width="2"/>' +
          '<text x="330" y="156" text-anchor="middle" font-size="15" fill="currentColor">بيضاء</text>' +
          '<circle cx="330" cy="240" r="34" fill="none" stroke="currentColor" stroke-width="2"/>' +
          '<text x="330" y="246" text-anchor="middle" font-size="15" fill="currentColor">صفيحات</text>' +
          "</svg>",
      },
      sources: ["https://www.ncbi.nlm.nih.gov/books/NBK223709/"],
      quiz: {
        question: "من أين تأتي خلايا الدم الجديدة التي يحتاجها الجسم كل يوم؟",
        options: ["من الكبد فقط", "من الخلايا الجذعية في نخاع العظم", "من الطعام مباشرة", "من خلايا الجلد"],
        correct: 1,
        explanation: "الخلايا الجذعية الدموية في نخاع العظم تنتج خلايا الدم الحمراء والبيضاء والصفائح باستمرار.",
        concept: "الخلايا الجذعية الدموية",
      },
    },
    {
      id: "history",
      type: "timeline",
      layout: "vertical",
      eyebrow: "نبذة تاريخية",
      title: "عقود من الاكتشافات غيرت الفكرة",
      visual: {
        type: "timeline",
        items: [
          { date: "1961", label: "اكتشاف الخلايا الجذعية المكوّنة للدم في الفئران" },
          { date: "1981", label: "عزل خلايا جذعية جنينية من الفئران" },
          { date: "1998", label: "أول خطوط خلايا جذعية جنينية بشرية" },
          { date: "2006", label: "إعادة برمجة خلايا بالغة إلى خلايا جذعية محفزة القدرة" },
        ],
      },
      sources: ["https://doi.org/10.1016/j.cell.2006.07.024"],
      quiz: {
        question: "ما أهمية اكتشاف عام 2006 في هذا التسلسل؟",
        options: ["أثبت أن الدم يتجدد", "أمكن إعادة برمجة خلايا بالغة لجذعية", "اكتشفت الخلايا الجذعية أصلًا", "بدأت زراعة نخاع العظم"],
        correct: 1,
        explanation: "أظهر تاكاهاشي وياماناكا أن خلايا بالغة يمكن إعادة برمجتها إلى خلايا جذعية محفزة القدرة.",
        concept: "إعادة البرمجة",
      },
    },
    {
      id: "trap",
      type: "trap",
      layout: "myth-fact",
      eyebrow: "خطأ شائع",
      title: "ليست علاجًا سحريًا لكل الأمراض",
      visual: {
        type: "trap",
        myth: "حقنة واحدة من الخلايا الجذعية تشفي كل الأمراض وتجدد الجسم كله.",
        fact: "العلاجات المثبتة محدودة ومحددة، مثل زراعة نخاع العظم لبعض أمراض الدم. أما غير ذلك فما زال بحثًا جاريًا، وبعض ما يُسوَّق لم تثبت فائدته.",
        mythLabel: "الاعتقاد الشائع",
        factLabel: "الواقع",
      },
      sources: ["https://medlineplus.gov/stemcells.html"],
      quiz: {
        question: "أيُّ العبارات التالية أدق علميًا؟",
        options: ["الخلايا الجذعية تعالج كل الأمراض اليوم", "بعض الاستخدامات مثبتة وأخرى ما زالت بحثية", "الخلايا الجذعية لا فائدة طبية لها", "كل ما يباع علاجًا مثبت علميًا"],
        correct: 1,
        explanation: "زراعة نخاع العظم علاج مثبت لبعض أمراض الدم، بينما استخدامات كثيرة أخرى ما زالت قيد البحث والتجربة.",
        concept: "حدود العلاج",
      },
    },
    {
      id: "recap",
      type: "recap",
      layout: "cards",
      eyebrow: "الخلاصة",
      title: "ثلاثة أشياء تستحق التذكر",
      body: "الخلية الجذعية تجدد نفسها وتتحول لمتخصصة.\nقدرتها تختلف: شاملة في الجنين، ومحدودة في البالغ.\nالبيئة المحيطة هي من يوجه قرارها.",
    },
    {
      id: "sources",
      type: "sources",
      layout: "list",
      eyebrow: "المصادر",
      title: "من أين جاءت هذه المعلومات؟",
      body: "هذا الدرس تعليمي مبسط ولا يُعد نصيحة طبية؛ والعلاجات المذكورة أمثلة تعليمية.",
      sources: [
        "Stem Cell Primer، المعاهد الوطنية للصحة عبر NCBI — https://www.ncbi.nlm.nih.gov/books/NBK223709/",
        "MedlinePlus، صفحة الخلايا الجذعية — https://medlineplus.gov/stemcells.html",
        "Takahashi & Yamanaka (2006)، مجلة Cell — https://doi.org/10.1016/j.cell.2006.07.024",
      ],
    },
  ],
};
