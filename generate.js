const crypto = require("crypto");

const FIREBASE_DB_URL = (
  process.env.FIREBASE_DB_URL || "https://exam-f8e53-default-rtdb.firebaseio.com"
).replace(/\/+$/, "");

const FIREBASE_AUTH_SECRET = process.env.FIREBASE_AUTH_SECRET || "";
const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

// Grounded textbook summary base strictly from Dr. Assem Khalaf's book (Chapters 1-5)
const BOOK_CHAPTERS_BASE = `
المرجع الوحيد المسموح به: كتاب «تحليلات الأعمال والتنقيب في البيانات» — د. عاصم خلف (الفصول 1 إلى 5 فقط).
ممنوع تماماً اختراع أمثلة أو مفاهيم خارج هذه النقاط:

الفصل الأول: مقدمة في تحليلات الأعمال وذكاء البيانات (ص 9–20)
- الفرق بين البيانات (Data: حقائق خام)، المعلومات (Information: بيانات معالجة لها معنى)، المعرفة (Knowledge: توظيف المعلومات لاتخاذ قرار).
- أنواع تحليلات الأعمال الثلاثة: الوصفي (Descriptive: ماذا حدث؟)، التنبؤي (Predictive: ماذا سيحدث؟)، التوجيهي/المعياري (Prescriptive: ماذا يجب أن نفعل؟).
- الفرق بين ذكاء الأعمال (BI) وتحليلات الأعمال (BA) والجدول 1: BI يركز على التاريخي والحالي وتقارير ولوحات الأداء، بينما BA يستخدم النمذجة والإحصاء لاستشراف المستقبل.
- دورة حياة تحليل البيانات (7 مراحل): فهم الأعمال والمشكلة، جمع البيانات، تنظيف وتجهيز البيانات (Data Preparation / Wrangling)، التحليل الاستكشافي (EDA)، النمذجة، تفسير واستخلاص الرؤى (Interpretation & Insights)، واتخاذ القرار ومتابعته.
- التفكير التحليلي: مثال ارتفاع معدل دوران الموظفين إلى 15% يثبت أن البيانات وحدها لا تكفي بدون تحليل الأسباب الجذرية.
- أدوات واستراتيجيات التحليل: تحليل الفجوات (Gap Analysis)، SWOT، تحليل السبب الجذري (Root Cause: 5 Whys وFishbone Diagram)، تحليل أصحاب المصلحة (Stakeholder)، وسلسلة القيمة (Value Chain).
- الأدوار الوظيفية الستة: محلل الأعمال، مهندس البيانات (Data Engineer)، عالم البيانات، مصمم البيانات، مدقق اللغة، ومنسق البيانات (وفقاً لنص الكتاب ص 18–20).

الفصل الثاني: مستودعات البيانات Data Warehousing (ص 28–64)
- تعريف مستودع البيانات: نظام موجه للموضوع (Subject-Oriented)، متكامل (Integrated)، غير متطاير (Non-Volatile)، ومتغير زمنياً (Time-Variant) لدمج البيانات التاريخية ودعم القرار.
- مكونات نظم إدارة قواعد البيانات (DBMS): محرك التخزين، لغة الاستعلام، معالج الاستعلام، محرك التحسين، مدير المعاملات، سجل البيانات، وفهارس البيانات. وتطور قواعد البيانات: الهرمية والشبكية، العلائقية، الكائنية.
- المعمارية ثلاثية الطبقات (Three-Tier): طبقة مصادر البيانات والتخزين (Bottom)، طبقة مستودع البيانات والخادم (Middle)، وطبقة العرض والتطبيقات (Top).
- النمذجة متعددة الأبعاد (ROLAP / MOLAP)، ومخطط النجمة (Star Schema) مقابل مخطط ندفة الثلج (Snowflake Schema) الذي يطبق التطبيع (Normalization) مما يبطئ الربط، وجداول الحقائق (Fact Tables: المقاييس) وجداول الأبعاد (Dimension Tables: السياق).
- تاريخ المستودعات (Teradata 1983، بيل إنمون Bill Inmon).
- أنواع المستودعات: المؤسسي (EDW)، التشغيلي (ODS: بيانات قريبة من الوقت الحقيقي)، ومتجر البيانات المتخصص (Data Mart: يخدم قسماً محدداً).
- مقارنة مستودع البيانات (Data Warehouse) ببحيرة البيانات (Data Lake: بيانات منظمة وشبه منظمة وغير منظمة بدون هيكلة مسبقة) وData Mart.
- المكونات الإدارية: مدير التحميل (Load Manager)، مدير المستودع (Warehouse Manager)، مدير الاستعلام (Query Manager / Front-end)، وأدوات وصول المستخدم النهائي (End-User Access Tools).
- عملية ETL (Extract, Transform, Load)، والتحميل الكامل (Full Load) مقابل التدريجي (Incremental Load).
- أدوات ETL: Informatica PowerCenter (تجارية متقدمة بتكلفة مرتفعة)، Talend Open Studio، Microsoft SSIS (مناسبة لبيئات SQL Server)، وApache NiFi (مفتوحة المصدر وتدعم تدفق البيانات الفوري).
- الفرق بين OLTP (المعاملات اليومية السريعة والدقيقة) وOLAP (التحليل التاريخي الاستراتيجي ودعم القرار)، ومقارنة المستودعات السحابية والذاتية (Oracle Autonomous DW، SAP Datasphere).
- تحديات مستودعات البيانات السبعة: جودة البيانات، تكامل المصادر، حجم البيانات وسرعة الاستعلامات، التحديث الدوري، التكلفة، والأمان.

الفصل الثالث: التنقيب في البيانات Data Mining (ص 78–95)
- التنقيب جزء جوهري من عملية اكتشاف المعرفة في البيانات (KDD: Knowledge Discovery in Databases).
- أساليب التنقيب الأربعة: التصنيف (Classification مثل ID3 وSVM)، التجميع (Clustering مثل K-means غير الخاضع للإشراف)، قواعد الارتباط (Association Rules مثل Apriori لتحليل سلة المشتريات)، واكتشاف الشذوذ (Anomaly Detection لكشف الاحتيال).
- مراحل التنقيب الست: فهم الأعمال، فهم البيانات، التجهيز، النمذجة، التقييم، والنشر.
- تطبيقاته في التسويق، المالية، التجزئة، والرعاية الصحية.
- البرمجيات المجانية/مفتوحة المصدر (Weka, Orange, RapidMiner, KNIME, R) مقابل التجارية المدفوعة (SAS Enterprise Miner, IBM SPSS Modeler, Oracle Data Mining).
- المعالجة المتوازية الضخمة (MPP: Massively Parallel Processing) كمتطلب تقني للبيانات الضخمة.

الفصل الرابع: جودة البيانات والمعالجة المسبقة (ص 103–115)
- تنظيف البيانات (Data Cleaning): معالجة القيم المفقودة، الشاذة، عدم الاتساق، الأخطاء الإملائية، التكرارات، وتباين التنسيقات.
- أنواع القيم المفقودة: عشوائية تماماً (MCAR)، عشوائية مشروطة (MAR)، وغير عشوائية (MNAR).
- طرق التعويض (Imputation): المتوسط، الوسيط، المنوال، أو خوارزميات KNN.
- التكامل والتحويل: التوحيد القياسي (Standardization)، التطبيع، والتشفير.
- تقليل البيانات (Data Reduction): اختيار الميزات (Feature Selection مثل RFE وChi-Square وLasso) مقابل استخراج الميزات (Feature Extraction مثل PCA).
- التلخيص الوصفي والجداول المحورية (Pivot Tables)، والفحوصات المنطقية (Logical Checks) لاكتشاف عدم الاتساق.

الفصل الخامس: التحليلات التنبؤية (ص 124–131)
- الفرق بين التحليلات الوصفية (ماذا حدث؟) والتنبؤية (ماذا سيحدث؟) والجدول 16.
- الانحدار اللوجستي (Logistic Regression) للتنبؤ بالمتغيرات الفئوية/الثنائية، والانحدار الخطي للمستمرة.
- التنبؤ بالسلاسل الزمنية (Forecasting): المتوسط المتحرك (Moving Average)، الانحدار الزمني، ونموذج ARIMA.
- نماذج متقدمة (جدول 18): الغابات العشوائية (Random Forest: تجمع عدة أشجار لتقليل التجهيز المفرط Overfitting)، شبكات LSTM للتنبؤ بالبيانات التسلسلية والسلاسل الزمنية.
- القيمة الدائمة للعميل (CLV: Customer Lifetime Value) كأحد أبرز تطبيقات التحليلات التنبؤية في التسويق، إضافةً إلى سلاسل الإمداد والمالية والرعاية الصحية.
`.trim();

const PERSONA_STYLES = [
  "أسلوب طالب جامعي يشرح لزميله الفكرة ببساطة وربط منطقي متسلسل مع لمسة شخصية طبيعية.",
  "أسلوب تحليلي منظّم يركز على «المشكلة التي يحلها كل فصل» ثم الأدوات والمقارنات الأساسية.",
  "أسلوب سردي متصل على هيئة فقرات مترابطة دون الإكثار من القوائم النقطية.",
  "أسلوب نقاط مكثفة ومنطقية تبدأ بالخلاصة التنفيذية لكل فصل ثم أهم الفروقات والمصطلحات.",
  "أسلوب المقارنات الذهنية: يوضح كل فصل عبر مقارنة مفهومه بمفاهيم متقاربة داخل الكتاب.",
  "أسلوب تطبيقي عملي يربط المفاهيم ببيئة العمل والشركات (من أمثلة الكتاب فقط).",
  "أسلوب تأملي/استنتاجي: يبدأ بسؤال محوري يجيب عنه كل فصل ويختم بجملة استيعاب شخصية.",
  "أسلوب خريطة ذهنية نصية تربط كل فصل بالفصل الذي يليه في سلسلة واحدة متكاملة.",
];

const CHAPTER_ORDERS = [
  "قدّم الفصول بالترتيب الطبيعي (1 ← 2 ← 3 ← 4 ← 5) مع جسر ربط قصير بين كل فصل والذي يليه.",
  "ابدأ بخلاصة عامة للخمسة فصول معاً، ثم فصّل كل فصل من الأول للخامس باختصار مختلف.",
  "اعرض كل فصل في صورة: الفكرة المحورية + أهم المصطلحات + خلاصة فهمي الشخصي.",
  "نظّم كل فصل كسؤالين يجيب عنهما النص (ما الذي يتناوله الفصل؟ وكيف يفيد في اتخاذ القرار؟).",
];

const FOCUS_ANGLES = [
  "ركّز في الربط على رحلة البيانات من لحظة جمعها حتى اتخاذ القرار التنبؤي.",
  "ركّز على التمييز الدقيق بين المصطلحات المتشابهة (BI/BA، OLTP/OLAP، Star/Snowflake، Feature Selection/Extraction).",
  "ركّز على الجانب العملي والأدوات المذكورة في الكتاب (ETL، KDD، Weka/RapidMiner، ARIMA/LSTM).",
  "ركّز على التحديات والمشكلات التي تعالجها كل مرحلة (مثل دوران الموظفين 15%، جودة البيانات، Overfitting).",
];

function getApiKeys() {
  const raw = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || "";
  return raw
    .split(/[\n,;]+/)
    .map((k) => k.trim())
    .filter(Boolean);
}

function sanitizeId(raw) {
  return String(raw || "").trim().replace(/\D/g, "");
}

function isValidQuadName(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter((p) => p.length >= 2);
  return parts.length >= 4;
}

function firebaseUrl(path) {
  const base = `${FIREBASE_DB_URL}/${path.replace(/^\/+/, "")}.json`;
  return FIREBASE_AUTH_SECRET
    ? `${base}?auth=${encodeURIComponent(FIREBASE_AUTH_SECRET)}`
    : base;
}

async function callGeminiWithRotation(promptText, startIndex) {
  const keys = getApiKeys();
  if (!keys.length) {
    throw new Error("NO_API_KEYS_CONFIGURED");
  }

  let lastError = null;
  for (let i = 0; i < keys.length; i++) {
    const keyIdx = (startIndex + i) % keys.length;
    const key = keys[keyIdx];
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      GEMINI_MODEL
    )}:generateContent?key=${encodeURIComponent(key)}`;

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: promptText }] }],
          generationConfig: {
            temperature: 0.92,
            topP: 0.95,
            maxOutputTokens: 2048,
          },
        }),
      });

      if (resp.ok) {
        const data = await resp.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p) => p.text || "")
            .join("")
            .trim() || "";
        if (!text) {
          throw new Error("EMPTY_MODEL_RESPONSE");
        }
        return { text, keySlot: keyIdx + 1 };
      }

      const errText = await resp.text();
      lastError = new Error(`GEMINI_HTTP_${resp.status}: ${errText.slice(0, 180)}`);

      // Rotate to next key on rate limit, quota, or invalid/suspended key errors
      if ([400, 401, 403, 429, 500, 503].includes(resp.status)) {
        continue;
      }
      break;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error("ALL_API_KEYS_FAILED");
}

function pickFrom(arr, seedHash, offset) {
  const byte = seedHash.readUInt16BE((offset * 2) % (seedHash.length - 1));
  return arr[byte % arr.length];
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const studentId = sanitizeId(body.studentId);
    const studentName = String(body.studentName || "").trim().replace(/\s+/g, " ").slice(0, 100);

    if (!isValidQuadName(studentName)) {
      return res.status(400).json({
        error: "من فضلك أدخل الاسم الرباعي كاملاً (4 أسماء على الأقل).",
      });
    }

    if (!/^\d{10}$/.test(studentId)) {
      return res.status(400).json({
        error: "رقم الكارنيه يجب أن يتكون من 10 أرقام بالضبط (لا أقل ولا أكثر).",
      });
    }

    // 1. Check Firebase Realtime Database first (strict one-time lock across all devices)
    const fbGet = await fetch(firebaseUrl(`summaries/${studentId}`));
    if (!fbGet.ok) {
      return res.status(502).json({
        error: "تعذر الاتصال بقاعدة البيانات حالياً. تأكد من إعدادات Firebase Rules.",
      });
    }
    const existing = await fbGet.json();
    if (existing && existing.summary) {
      return res.status(200).json({
        alreadyGenerated: true,
        record: existing,
      });
    }

    // 2. Build deterministic-yet-unique stylistic seed for this student
    const entropy = `${studentId}|${studentName}|${Date.now()}|${crypto.randomBytes(8).toString("hex")}`;
    const seedHash = crypto.createHash("sha256").update(entropy).digest();
    const summaryCode = `BA-${seedHash.toString("hex").slice(0, 8).toUpperCase()}`;

    const persona = pickFrom(PERSONA_STYLES, seedHash, 0);
    const structure = pickFrom(CHAPTER_ORDERS, seedHash, 1);
    const angle = pickFrom(FOCUS_ANGLES, seedHash, 2);

    const prompt = `
أنت تساعد طالباً جامعياً في صياغة **ملخص شخصي فريد ومختلف تماماً** للفصول من الأول إلى الخامس من كتاب «تحليلات الأعمال والتنقيب في البيانات» للدكتور عاصم خلف.

بصمة هذا الطالب: ${summaryCode}
الأسلوب المطلوب حصرياً: ${persona}
تنظيم العرض: ${structure}
زاوية التركيز: ${angle}

شروط صارمة:
1. التزم 100% بالمعلومات والمصطلحات والأمثلة الموجودة في النص المرجعي بالأسفل فقط، ولا تضف أي معلومة أو مثال من خارج الكتاب.
2. اكتب باللغة العربية الفصحى السلسة البسيطة بلسان طالب يعرض فهمه هو (تجنب القوالب الجامدة والمتكررة).
3. نوّع في المفردات وترتيب الجمل وطريقة الربط بين الأفكار حتى لا تتشابه هذه النسخة مع أي نسخة أخرى.
4. قسّم المخرج بوضوح بعناوين للفصول الخمسة (الفصل الأول حتى الفصل الخامس)، واجعل الطول متوازناً (حوالي 550 إلى 750 كلمة إجمالاً).
5. في نهاية كل فصل اكتب جملة قصيرة بعنوان «الفكرة التي علقت في ذهني:» بأسلوب طبيعي ومختلف.

النص المرجعي المعتمد:
${BOOK_CHAPTERS_BASE}
`.trim();

    const startKeyIndex = seedHash[0] % Math.max(1, getApiKeys().length);
    const { text, keySlot } = await callGeminiWithRotation(prompt, startKeyIndex);

    const record = {
      studentId,
      studentName: studentName || studentId,
      summaryCode,
      styleLabel: persona.split(" ").slice(0, 4).join(" "),
      summary: text,
      createdAt: new Date().toISOString(),
      keySlot,
    };

    // 3. Save atomically using conditional ETag check or direct PUT
    const fbPut = await fetch(firebaseUrl(`summaries/${studentId}`), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(record),
    });

    if (!fbPut.ok) {
      return res.status(502).json({
        error: "تم توليد الملخص لكن تعذر حفظه في قاعدة البيانات. راجع قواعد Firebase.",
      });
    }

    return res.status(200).json({
      alreadyGenerated: false,
      record,
    });
  } catch (err) {
    console.error("Generation error:", err);
    if (String(err?.message).includes("NO_API_KEYS_CONFIGURED")) {
      return res.status(500).json({
        error: "لم تتم إضافة مفاتيح GEMINI_API_KEYS بعد في إعدادات السيرفر.",
      });
    }
    return res.status(500).json({
      error: `حدث خطأ أثناء التوليد: ${String(err && err.message ? err.message : err).slice(0, 140)}`,
    });
  }
}
