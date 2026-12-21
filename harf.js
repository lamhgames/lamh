/* harf.js — لمه: آخر حرف (٢ لـ٨ لاعبين)
   واحد بيقول كلمة، اللي بعده يقول كلمة بتبدأ بآخر حرف. الموضوع بيتختار عشوائي
   من عند اللعبة (بلاد / أسماء ولاد / أسماء بنات / حاجات / فواكه وخضار)، واللي
   بيبدأ كمان عشوائي مش المضيف. كل لاعب عنده ٢٠ ثانية، واللعبة ٣ جولات.

   التسامح في الحروف: حرف ناقص أو زايد أو حرف مكان حرف بيتحسب برضه، لأن ده
   غلط طبيعي والناس بتحصل معاها.

   مستقل لوحده: بيحقن الـ CSS بتاعه (hf-)، وبيشتغل في صفحة تجربة بـ LamhHarf.solo(root).
   نفس عقد الغرفة: init / action / tick / pub / priv / render. */
(function () {
  "use strict";

  var TURN_MS = 20000, RESULT_MS = 3200, ROUNDS = 3;
  var COLORS = ["#37d0a0", "#ff8a5b", "#6ba6ff", "#f4cf7a", "#c78bff", "#ff6a9c"];

  var TOPICS = [
    { key: "balad", label: "بلاد", list: ["مصر","السعودية","اليمن","الاردن","سوريا","لبنان","العراق","فلسطين","ليبيا","تونس","الجزائر","المغرب","السودان","موريتانيا","الصومال","جيبوتي","الكويت","قطر","البحرين","عمان","الامارات","تركيا","ايران","باكستان","الهند","الصين","اليابان","كوريا","تايلاند","ماليزيا","اندونيسيا","الفلبين","فيتنام","روسيا","اوكرانيا","بولندا","المانيا","فرنسا","ايطاليا","اسبانيا","البرتغال","اليونان","هولندا","بلجيكا","سويسرا","النمسا","السويد","النرويج","الدنمارك","فنلندا","انجلترا","ايرلندا","امريكا","كندا","المكسيك","البرازيل","الارجنتين","تشيلي","بيرو","كولومبيا","فنزويلا","كوبا","نيجيريا","كينيا","اثيوبيا","غانا","السنغال","الكاميرون","اوغندا","تنزانيا","زامبيا","زيمبابوي","موزمبيق","انغولا","تشاد","مالي","النيجر","افغانستان","نيبال","بنغلاديش","سريلانكا","ميانمار","لاوس","منغوليا","كازاخستان","اوزبكستان","اذربيجان","جورجيا","ارمينيا","استراليا","نيوزيلندا","فيجي","قبرص","مالطا","البانيا","كرواتيا","صربيا","بلغاريا","رومانيا","المجر","التشيك","سلوفاكيا","سلوفينيا","استونيا","لاتفيا","ليتوانيا","بيلاروسيا","مولدوفا","البوسنة","مقدونيا","ايسلندا","لوكسمبورغ","موناكو","بوتان"] },
    { key: "walad", label: "أسماء ولاد", list: ["احمد","محمد","محمود","مصطفي","علي","عمر","خالد","يوسف","ابراهيم","حسن","حسين","كريم","طارق","سامي","هاني","وليد","ياسر","عمرو","انس","زياد","سيف","ادم","مالك","معاذ","عز","رامي","شريف","فادي","مينا","بيشوي","جورج","كيرلس","رمضان","سيد","عصام","اشرف","ايهاب","بهاء","تامر","ثروت","جمال","حاتم","رافت","سعد","شادي","صابر","ضياء","طلعت","عادل","غانم","فتحي","قاسم","كمال","لطفي","مجدي","نبيل","هشام","وجدي","يحيي","اسامة","بلال","تميم","حمزة","رضا","سليم","شوقي","صالح","عمران","فؤاد","قيس","مازن","نور","هيثم","وسام","ياسين","بشير","جابر","حمدي","زكي","سامح","شعبان","صلاح","عاطف","علاء","فريد","مروان","منصور","مؤمن","نادر","ناصر","هادي","وائل","ادهم","حازم","خليل","داوود","راضي","زين","سعيد","شاكر","طلال","عبادة","فتحي","قصي","كنان","مؤنس"] },
    { key: "bint", label: "أسماء بنات", list: ["فاطمة","عائشة","مريم","سارة","نور","هبة","منى","سلمى","ياسمين","دينا","رانيا","شيماء","امنية","اسراء","هاجر","خديجة","زينب","رقية","اسماء","صفاء","ولاء","دعاء","ندى","رنا","ريم","لينا","ملك","جنى","تالا","ميرا","سما","جودي","حبيبة","رحمة","براءة","تقى","ثريا","جميلة","حنان","خلود","داليا","رشا","زهرة","سعاد","شروق","صباح","ضحى","عبير","غادة","فرح","قمر","كوثر","لمياء","مها","نهى","هدى","وفاء","يارا","امل","بسمة","تغريد","حسناء","خولة","رغد","زينة","سحر","شهد","صابرين","علا","فاتن","كريمة","لبنى","مروة","نجوى","همسة","ورد","يمنى","اية","ايمان","بثينة","تسنيم","جهاد","حياة","رحاب","زهراء","سلوى","سهام","شيرين","عفاف","فايزة","كاميليا","لطيفة","مادلين","نرمين","هالة","يوستينا","مارينا","فيبي","ماريان","انجي","بسنت","تيريزا","جوانا"] },
    { key: "hagat", label: "حاجات", list: ["كتاب","قلم","كوباية","موبايل","شنطة","كرسي","ترابيزة","باب","شباك","سرير","مرايا","ساعة","مفتاح","جزمة","قميص","بنطلون","طبق","معلقة","سكينة","شوكة","حلة","طاسة","تلاجة","غسالة","مروحة","تكييف","لمبة","كابل","شاحن","سماعة","تلفزيون","راديو","كنبة","سجادة","ستارة","مخدة","بطانية","ملاية","فوطة","صابونة","فرشاة","مشط","مقص","مسطرة","كراسة","استيكة","براية","حقيبة","محفظة","نظارة","قبعة","سلسلة","خاتم","برفان","منديل","طوب","شاكوش","مسمار","سلك","حبل","سطل","مكنسة","فنجان","بوتاجاز","فرن","ميكروويف","خلاط","كاتل","صينية","شمعة","كبريت","ولاعة","مروحة","مقص","دباسة","كليبس","جرس","ساعة","بوصلة","تليسكوب","ميكروسكوب","كاميرا","ريموت","بطارية","فيشة","ترمس","زجاجة","كوب","طبق","سرفيس","منشفة","شمسية","مظلة","سلم","سكينة","شاكوش","منشار","مسامير"] },
    { key: "fawakeh", label: "فواكه وخضار", list: ["تفاح","برتقان","موز","عنب","مانجا","جوافة","بطيخ","شمام","فراولة","خوخ","مشمش","برقوق","كمثري","رمان","تين","كيوي","اناناس","ليمون","يوسفي","افوكادو","تمر","طماطم","خيار","بصل","ثوم","جزر","بطاطس","باذنجان","كوسة","فلفل","ملفوف","كرنب","سبانخ","خس","جرجير","بقدونس","كزبرة","شبت","فجل","لفت","بنجر","قرنبيط","بروكلي","بامية","ملوخية","فاصوليا","لوبيا","بسلة","عدس","فول","حمص","ترمس","ذرة","قمح","شعير","ارز","سمسم","توت","بلح","كاكا","باباي","كرز","جوافة","مانجوستين","ليتشي","رمان","سفرجل","نكتارين","بوملي","كلمنتين","شمندر","خرشوف","كرفس","شمر","رجلة","سلق","قرع","يام"] }
  ];
  var LETTERS = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي".split("");

  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    return String(s == null ? "" : s)
      .replace(DIAC, "")
      .replace(/[أإآٱ]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/[^\u0621-\u064A]/g, "");
  }
  var CONF = {
    "ا": "اهوي", "ب": "بپ", "ت": "تط", "ث": "ثتس", "ج": "جحخ", "ح": "حجخه",
    "خ": "خحج", "د": "دض", "ذ": "ذزظ", "ر": "رز", "ز": "زذر", "س": "سصشث",
    "ش": "شس", "ص": "صسض", "ض": "ضدص", "ط": "طت", "ظ": "ظذز", "ع": "عغ",
    "غ": "غع", "ف": "فق", "ق": "قكف", "ك": "كق", "ل": "ل", "م": "من",
    "ن": "نم", "ه": "هةاح", "و": "و", "ي": "يىئ"
  };
  /* بيتقبل لو الحرف المطلوب هو أول حرف، أو تاني حرف (حرف ناقص/زايد)، أو حرف
     قريب منه في الشكل أو النطق (حرف مكان حرف). */
  function letterOk(word, need) {
    var w = norm(word), n = norm(need);
    if (!w || !n) return false;
    if (w.length > 3 && w.slice(0, 2) === "ال") w = w.slice(2);
    var c0 = w.charAt(0), c1 = w.charAt(1);
    if (c0 === n || c1 === n) return true;
    return (CONF[n] || "").indexOf(c0) >= 0;
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function topicOf(key) {
    for (var i = 0; i < TOPICS.length; i++) if (TOPICS[i].key === key) return TOPICS[i];
    return TOPICS[0];
  }
  function wordsFor(key, letter) {
    var t = topicOf(key);
    return t.list.filter(function (w) { return norm(w).charAt(0) === norm(letter) || norm(w).charAt(1) === norm(letter); });
  }

  /* ---- الحالة ------------------------------------------------------------- */
  function lastLetter(word) {
    var w = norm(word);
    return w ? w.charAt(w.length - 1) : "";
  }

  function init(ids, opts) {
    ids = ids || [];
    opts = opts || {};
    var names = opts.names || {};
    var players = ids.map(function (id, i) {
      return { id: id, name: names[id] || "", idx: i, score: 0, color: COLORS[i % COLORS.length] };
    });
    var starter = Math.floor(Math.random() * Math.max(1, players.length));
    return {
      type: "harf", players: players, phase: "intro", round: 1, rounds: ROUNDS,
      topicKey: pick(TOPICS).key, need: pick(LETTERS), word: "", wordBy: null,
      starter: starter, turn: starter, answered: 0,
      left: TURN_MS, resultLeft: 0, last: null, feed: [],
      botLeft: 0, ticked: 0
    };
  }

  function cur(g) { return g.players[g.turn] || null; }

  function nextTurn(g) {
    g.answered++;
    if (g.answered >= g.players.length) {
      g.round++;
      if (g.round > g.rounds) { g.phase = "done"; return; }
      g.answered = 0;
      var others = TOPICS.filter(function (t) { return t.key !== g.topicKey; });
      g.topicKey = pick(others).key;
      g.need = pick(LETTERS);
      g.word = ""; g.wordBy = null;
      g.starter = (g.starter + 1) % g.players.length;
      g.turn = g.starter;
    } else {
      g.turn = (g.turn + 1) % g.players.length;
      g.need = g.word ? lastLetter(g.word) : pick(LETTERS);
    }
    g.phase = "turn";
    g.left = TURN_MS;
    g.last = null;
    g.botLeft = rnd(2600, 9000);
  }

  function action(g, pid, msg) {
    if (!g || !msg) return false;
    var p = cur(g);
    if (msg.a === "start" && g.phase === "intro") {
      g.phase = "turn"; g.left = TURN_MS; g.botLeft = rnd(2600, 9000);
      return true;
    }
    if (msg.a === "answer" && g.phase === "turn" && p && p.id === pid) {
      var text = String(msg.text || "").trim();
      if (!text) return false;
      var ok = letterOk(text, g.need);
      if (ok) {
        var pts = 10 + Math.min(5, Math.floor(g.left / 4000));
        p.score += pts;
        g.word = text; g.wordBy = pid;
        g.last = { pid: pid, text: text, ok: true, points: pts, need: g.need };
        g.feed.push({ pid: pid, text: text, ok: true, round: g.round });
      } else {
        g.word = ""; g.wordBy = null;
        g.last = { pid: pid, text: text, ok: false, points: 0, need: g.need };
        g.feed.push({ pid: pid, text: text, ok: false, round: g.round });
      }
      g.phase = "result"; g.resultLeft = RESULT_MS;
      return true;
    }
    if (msg.a === "pass" && g.phase === "turn" && p && p.id === pid) {
      g.word = ""; g.wordBy = null;
      g.last = { pid: pid, text: "", ok: false, points: 0, pass: true, need: g.need };
      g.phase = "result"; g.resultLeft = RESULT_MS;
      return true;
    }
    if (msg.a === "next" && g.phase === "result") { nextTurn(g); return true; }
    return false;
  }

  function botPlay(g) {
    var p = cur(g);
    if (!p) return;
    var pool = wordsFor(g.topicKey, g.need).filter(function (w) {
      return norm(w) !== norm(g.word);
    });
    // البوت بيغلط ساعات أو بيفوّت، زي الناس
    if (!pool.length || Math.random() < 0.14) {
      g.word = ""; g.wordBy = null;
      g.last = { pid: p.id, text: "", ok: false, points: 0, timeout: true, need: g.need };
      g.phase = "result"; g.resultLeft = RESULT_MS;
      return;
    }
    var w = pick(pool);
    var pts = 10 + Math.min(5, Math.floor(g.left / 4000));
    p.score += pts;
    g.word = w; g.wordBy = p.id;
    g.last = { pid: p.id, text: w, ok: true, points: pts, need: g.need };
    g.feed.push({ pid: p.id, text: w, ok: true, round: g.round });
    g.phase = "result"; g.resultLeft = RESULT_MS;
  }

  function tick(g, dtMs) {
    if (!g) return false;
    var dt = Math.min(200, dtMs || 0);
    g.ticked += dt;
    if (g.phase === "turn") {
      g.left -= dt;
      var p = cur(g);
      if (p && p.bot) {
        g.botLeft -= dt;
        if (g.botLeft <= 0) { botPlay(g); return true; }
      }
      if (g.left <= 0) {
        g.left = 0;
        g.word = ""; g.wordBy = null;
        g.last = { pid: p ? p.id : null, text: "", ok: false, points: 0, timeout: true, need: g.need };
        g.phase = "result"; g.resultLeft = RESULT_MS;
        return true;
      }
      return false;
    }
    if (g.phase === "result") {
      g.resultLeft -= dt;
      if (g.resultLeft <= 0) { nextTurn(g); return true; }
      return false;
    }
    return false;
  }

  /* لاعب خرج: بنشيله من الدور. لو كان دوره، الدور بيتخطاه؛ ولو فضل أقل من
     اتنين اللعبة بتخلص. */
  function drop(g, id) {
    if (!g || !g.players) return false;
    var curId = cur(g) ? cur(g).id : null;
    var n = g.players.length;
    g.players = g.players.filter(function (p) { return p.id !== id; });
    if (g.players.length === n) return false;
    if (g.players.length < 2) { g.phase = "done"; return true; }
    if (curId && curId !== id) {
      var k = -1;
      g.players.forEach(function (p, i) { if (p.id === curId) k = i; });
      g.turn = k >= 0 ? k : Math.min(g.turn, g.players.length - 1);
    } else {
      g.turn = Math.min(g.turn, g.players.length - 1);
      if (g.phase === "turn") g.left = Math.min(g.left, 900);
    }
    if (g.answered > g.players.length) g.answered = 0;
    return true;
  }

  function pub(g) {
    return {
      type: "harf", phase: g.phase, round: g.round, rounds: g.rounds,
      topic: g.topicKey, topicLabel: topicOf(g.topicKey).label,
      need: g.need, word: g.word, wordBy: g.wordBy,
      turn: g.turn, turnId: (cur(g) || {}).id || null,
      left: Math.max(0, Math.round(g.left)),
      last: g.last, feed: g.feed.slice(-8),
      players: g.players.map(function (p) {
        return { id: p.id, name: p.name, score: p.score, color: p.color, idx: p.idx, bot: p.bot ? 1 : 0 };
      })
    };
  }

  function priv(g, pid) {
    var p = null;
    g.players.forEach(function (x) { if (x.id === pid) p = x; });
    return { me: p ? p.idx : 0, myTurn: !!(cur(g) && cur(g).id === pid) };
  }

  /* ---- الستايل ------------------------------------------------------------ */
  var CSS = [
    ".hf-wrap{direction:rtl;font-family:GT America,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#eef3f8;display:flex;flex-direction:column;gap:10px}",
    ".hf-top{display:flex;gap:6px;flex-wrap:wrap}",
    ".hf-chip{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:5px 11px;font-size:12px;color:rgba(255,255,255,.72)}",
    ".hf-chip b{color:#8ef0c4}",
    ".hf-timer{margin-inline-start:auto;font-weight:700}",
    ".hf-timer.is-low{background:rgba(255,90,90,.18);border-color:rgba(255,120,110,.5);color:#ffb4a8}",
    ".hf-scores{display:flex;gap:6px;flex-wrap:wrap}",
    ".hf-sc{display:flex;align-items:center;gap:6px;background:rgba(255,255,255,.05);border-radius:12px;padding:5px 10px;font-size:12px;border:1px solid transparent}",
    ".hf-sc i{width:8px;height:8px;border-radius:50%;flex:0 0 auto}",
    ".hf-sc b{color:#8ef0c4}",
    ".hf-sc.is-turn{border-color:rgba(55,208,160,.55);background:rgba(55,208,160,.12)}",
    ".hf-board{position:relative;background:#0d151f;border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:12px;min-height:340px}",
    ".hf-letterbox{text-align:center;background:radial-gradient(120% 100% at 50% 0%,rgba(55,208,160,.16),rgba(255,255,255,.02));border:1px solid rgba(55,208,160,.22);border-radius:18px;padding:12px 10px}",
    ".hf-letterbox small{display:block;font-size:12px;color:rgba(255,255,255,.6);margin-bottom:2px}",
    ".hf-letter{font-size:64px;font-weight:700;line-height:1.05;color:#8ef0c4;text-shadow:0 6px 24px rgba(55,208,160,.28)}",
    ".hf-chain{font-size:12px;color:rgba(255,255,255,.55);margin-top:4px;min-height:18px}",
    ".hf-chain b{color:#eef3f8}",
    ".hf-turnline{text-align:center;font-size:14px;font-weight:700}",
    ".hf-turnline.is-me{color:#8ef0c4}",
    ".hf-bar{height:6px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}",
    ".hf-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#37d0a0,#8ef0c4);transition:width .2s linear}",
    ".hf-bar.is-low i{background:linear-gradient(90deg,#ff6a5a,#ffb4a8)}",
    ".hf-form{display:flex;gap:8px}",
    ".hf-form[hidden]{display:none}",
    ".hf-input{flex:1;min-height:50px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.05);color:#eef3f8;font:inherit;font-size:17px;padding:0 14px;text-align:center}",
    ".hf-input:focus{outline:none;border-color:rgba(55,208,160,.65)}",
    ".hf-send{flex:0 0 auto;min-height:50px;padding:0 18px;border-radius:14px;border:1px solid #37d0a0;background:#1c8a68;color:#04120a;font:inherit;font-size:15px;font-weight:700;cursor:pointer}",
    ".hf-send[disabled]{opacity:.45}",
    ".hf-thinking{text-align:center;font-size:13px;color:rgba(255,255,255,.55);padding:14px 0}",
    ".hf-feed{display:flex;flex-direction:column;gap:5px;margin-top:auto}",
    ".hf-fi{display:flex;align-items:center;gap:8px;font-size:12.5px;background:rgba(255,255,255,.04);border-radius:10px;padding:6px 10px;color:rgba(255,255,255,.78)}",
    ".hf-fi i{width:7px;height:7px;border-radius:50%;flex:0 0 auto}",
    ".hf-fi b{font-weight:700}",
    ".hf-fi .hf-pt{margin-inline-start:auto;color:#8ef0c4;font-weight:700}",
    ".hf-fi.is-bad{color:rgba(255,180,168,.85)}",
    ".hf-fi.is-bad .hf-pt{color:#ffb4a8}",
    ".hf-mid{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto;background:rgba(4,8,12,.6);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}",
    ".hf-scroll{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:6px}",
    ".hf-card{pointer-events:auto;background:rgba(8,14,20,.96);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:16px;width:100%;max-width:330px;display:flex;flex-direction:column;gap:9px;box-shadow:0 18px 44px rgba(0,0,0,.5);text-align:center}",
    ".hf-card h3{margin:0;font-size:17px}",
    ".hf-card p{margin:0;font-size:12.5px;line-height:1.8;color:rgba(255,255,255,.66)}",
    ".hf-card .hf-big{font-size:26px;font-weight:700;color:#8ef0c4}",
    ".hf-card .hf-big.is-bad{color:#ffb4a8}",
    ".hf-card .hf-rules{text-align:start;font-size:12.5px;line-height:1.9;color:rgba(255,255,255,.72)}",
    ".hf-card .hf-rules b{color:#8ef0c4}",
    ".hf-btns{display:flex;gap:8px}",
    ".hf-btn{flex:1;min-height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#eef3f8;font:inherit;font-size:14px;font-weight:700;cursor:pointer}",
    ".hf-btn.is-main{background:#1c8a68;border-color:#37d0a0;color:#04120a}",
    ".hf-row{display:flex;align-items:center;gap:8px;font-size:13px;background:rgba(255,255,255,.05);border-radius:11px;padding:7px 10px}",
    ".hf-row i{width:9px;height:9px;border-radius:50%}",
    ".hf-row b{margin-inline-start:auto;color:#8ef0c4;font-size:12px}"
  ].join("\n");

  function ensureCss() {
    if (document.getElementById("hf-css")) return;
    var s = document.createElement("style");
    s.id = "hf-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build(root, ctx) {
    ensureCss();
    root.innerHTML =
      '<div class="hf-wrap">' +
        '<div class="hf-top">' +
          '<span class="hf-chip hf-round">جولة <b>1</b>/3</span>' +
          '<span class="hf-chip hf-topic">الموضوع: <b>—</b></span>' +
          '<span class="hf-chip hf-timer"><b>20</b>ث</span>' +
        '</div>' +
        '<div class="hf-scores"></div>' +
        '<div class="hf-board">' +
          '<div class="hf-letterbox"><small>الكلمة تبدأ بحرف</small><div class="hf-letter">—</div><div class="hf-chain"></div></div>' +
          '<div class="hf-turnline"></div>' +
          '<div class="hf-bar"><i></i></div>' +
          '<form class="hf-form" autocomplete="off"><input class="hf-input" type="text" inputmode="text" placeholder="اكتب الكلمة" maxlength="30"><button class="hf-send" type="submit">قول</button></form>' +
          '<div class="hf-thinking" hidden></div>' +
          '<div class="hf-feed"></div>' +
          '<div class="hf-mid"></div>' +
        '</div>' +
      '</div>';
    var inst = {
      root: root, ctx: ctx,
      roundEl: root.querySelector(".hf-round"),
      topicEl: root.querySelector(".hf-topic"),
      timerEl: root.querySelector(".hf-timer"),
      scoresEl: root.querySelector(".hf-scores"),
      letterEl: root.querySelector(".hf-letter"),
      chainEl: root.querySelector(".hf-chain"),
      turnEl: root.querySelector(".hf-turnline"),
      barEl: root.querySelector(".hf-bar"),
      barIn: root.querySelector(".hf-bar i"),
      form: root.querySelector(".hf-form"),
      input: root.querySelector(".hf-input"),
      sendBtn: root.querySelector(".hf-send"),
      thinkEl: root.querySelector(".hf-thinking"),
      feedEl: root.querySelector(".hf-feed"),
      mid: root.querySelector(".hf-mid"),
      scoreKey: "", feedKey: "", midKey: "", wasMyTurn: false
    };
    inst.mid.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
      if (!b) return;
      // مهم: الغرفة كمان بتسمع أي [data-act] جوه الشاشة (عشان أزرار اللوبي).
      // من غير stopPropagation، دوسة «يلا نبدأ» كانت بتوصل للغرفة تعيد تشغيل
      // اللعبة من الأول بدل ما تبدأ الجولة.
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute("data-act");
      if (act === "start") { if (inst.ctx.send) inst.ctx.send({ a: "start" }); }
      else if (act === "again") { if (inst.ctx.restart) inst.ctx.restart(); }
      else if (inst.ctx.pickGame) inst.ctx.pickGame();
    });
    inst.form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = inst.input.value.trim();
      if (!v || !inst.ctx.send) return;
      inst.ctx.send({ a: "answer", text: v });
      inst.input.value = "";
    });
    root.__hf = inst;
    return inst;
  }

  /* ---- الشاشة ------------------------------------------------------------- */
  function render(root, st, pd, ctx) {
    var inst = root.__hf;
    if (!inst || !inst.form || !inst.form.isConnected) inst = build(root, ctx || {});
    inst.ctx = ctx || inst.ctx || {};
    if (!st) return;

    var myTurn = !!(pd && pd.myTurn) && st.phase === "turn";
    var meId = (inst.ctx && inst.ctx.meId) || "";
    var turnP = null, meP = null;
    st.players.forEach(function (p) { if (p.id === st.turnId) turnP = p; if (p.id === meId) meP = p; });

    inst.roundEl.innerHTML = "جولة <b>" + Math.min(st.round, st.rounds) + "</b>/" + st.rounds;
    inst.topicEl.innerHTML = "الموضوع: <b>" + esc(st.topicLabel) + "</b>";
    inst.letterEl.textContent = st.need || "—";
    inst.chainEl.innerHTML = st.word
      ? "الكلمة اللي قبلها: <b>" + esc(st.word) + "</b>"
      : "أول كلمة في الجولة — أي كلمة في الموضوع";

    var secs = Math.ceil(st.left / 1000);
    var running = st.phase === "turn";
    inst.timerEl.innerHTML = running ? "<b>" + secs + "</b>ث" : (st.phase === "result" ? "صح/غلط" : "—");
    inst.timerEl.classList.toggle("is-low", running && secs <= 5);
    inst.barEl.classList.toggle("is-low", running && secs <= 5);
    inst.barIn.style.width = Math.max(0, Math.min(100, (st.left / TURN_MS) * 100)) + "%";

    if (st.phase === "turn") {
      inst.turnEl.className = "hf-turnline" + (myTurn ? " is-me" : "");
      inst.turnEl.textContent = myTurn ? "دورك — كلمة بـ «" + st.need + "» في " + st.topicLabel : "دور " + (turnP ? turnP.name : "…");
      inst.form.hidden = !myTurn;
      inst.thinkEl.hidden = myTurn;
      inst.thinkEl.textContent = (turnP ? turnP.name : "") + " بيفكر…";
      if (myTurn) {
        inst.input.placeholder = "كلمة بـ " + st.need;
        if (!inst.wasMyTurn) { try { inst.input.focus(); } catch (e) {} }
      }
      inst.wasMyTurn = myTurn;
    } else {
      inst.turnEl.className = "hf-turnline";
      inst.turnEl.textContent = st.phase === "done" ? "خلصت اللعبة" : "استنى شوية…";
      inst.form.hidden = true;
      inst.thinkEl.hidden = true;
      inst.wasMyTurn = false;
    }

    var sk = st.players.map(function (p) { return p.id + ":" + p.score + ":" + (p.id === st.turnId ? 1 : 0); }).join("|");
    if (sk !== inst.scoreKey) {
      inst.scoreKey = sk;
      inst.scoresEl.innerHTML = st.players.map(function (p) {
        return '<div class="hf-sc' + (p.id === st.turnId ? " is-turn" : "") + '">' +
          '<i style="background:' + p.color + '"></i>' + esc(p.name) + " <b>" + p.score + "</b></div>";
      }).join("");
    }

    var fk = st.feed.map(function (f) { return f.pid + f.text + f.ok; }).join("|");
    if (fk !== inst.feedKey) {
      inst.feedKey = fk;
      inst.feedEl.innerHTML = st.feed.slice().reverse().map(function (f) {
        var p = null; st.players.forEach(function (x) { if (x.id === f.pid) p = x; });
        return '<div class="hf-fi' + (f.ok ? "" : " is-bad") + '"><i style="background:' + (p ? p.color : "#888") + '"></i>' +
          "<span>" + esc(p ? p.name : "") + ": <b>" + esc(f.text || "فوّت") + "</b></span>" +
          '<span class="hf-pt">' + (f.ok ? "✓" : "✗") + "</span></div>";
      }).join("");
    }

    // الكارت اللي في النص
    var key = st.phase + ":" + st.round + ":" + (st.last ? st.last.pid + st.last.text + st.last.ok : "");
    if (key !== inst.midKey) {
      inst.midKey = key;
      var host = inst.ctx.isHost !== false;
      if (st.phase === "intro") {
        inst.mid.innerHTML = '<div class="hf-card"><h3>آخر حرف</h3>' +
          '<div class="hf-rules">' +
          "١. اللعبة بتختار <b>الموضوع</b> و<b>اللي بيبدأ</b> عشوائي — مش المضيف.<br>" +
          "٢. كل واحد يقول كلمة في الموضوع بتبدأ بـ<b>آخر حرف</b> من كلمة اللي قبله.<br>" +
          "٣. معاك <b>٢٠ ثانية</b>، واللعبة <b>٣ جولات</b>.<br>" +
          "٤. الحرف لو ناقص أو زايد أو مكانه حرف تاني، بنحسبها عادي." +
          "</div>" +
          (host ? '<div class="hf-btns"><button type="button" class="hf-btn is-main" data-act="start">يلا نبدأ</button></div>'
                : '<p>استنى المضيف يبدأ…</p>') +
          "</div>";
      } else if (st.phase === "result" && st.last) {
        var lp = null; st.players.forEach(function (x) { if (x.id === st.last.pid) lp = x; });
        var nm = lp ? lp.name : "";
        inst.mid.innerHTML = '<div class="hf-card">' +
          (st.last.ok
            ? '<h3>' + esc(nm) + " جابها ✓</h3><div class=\"hf-big\">" + esc(st.last.text) + "</div><p>+" + st.last.points + " نقطة</p>"
            : '<h3>' + esc(nm) + (st.last.timeout ? " الوقت خلص" : " غلط") + "</h3>" +
              (st.last.text ? '<div class="hf-big is-bad">' + esc(st.last.text) + "</div>" : "") +
              "<p>كان لازم كلمة بـ «" + esc(st.last.need) + "»</p>") +
          "</div>";
      } else if (st.phase === "done") {
        var sorted = st.players.slice().sort(function (a, b) { return b.score - a.score; });
        inst.mid.innerHTML = '<div class="hf-card"><h3>خلصت — ' + esc(sorted[0] ? sorted[0].name : "") + " كسب 🏆</h3><div class=\"hf-scroll\">" +
          sorted.map(function (p, i) {
            return '<div class="hf-row"><i style="background:' + p.color + '"></i>' + (i + 1) + ". " + esc(p.name) + "<b>" + p.score + "</b></div>";
          }).join("") + "</div>" +
          (host ? '<div class="hf-btns"><button type="button" class="hf-btn is-main" data-act="again">العب تاني</button>' +
                  '<button type="button" class="hf-btn" data-act="pick">اختار لعبة</button></div>'
                : '<p>استنى المضيف: يلعب تاني أو يختار لعبة تانية</p>') +
          "</div>";
      } else {
        inst.mid.innerHTML = "";
      }
      inst.mid.style.display = inst.mid.children.length ? "flex" : "none";
    }
  }

  /* ---- تشغيل مستقل -------------------------------------------------------- */
  function solo(root, opts) {
    opts = opts || {};
    var bots = typeof opts.bots === "number" ? opts.bots : 3;
    var names = { me: opts.name || "انت" };
    var ids = ["me"];
    for (var i = 0; i < bots; i++) {
      var id = "b" + (i + 1);
      ids.push(id);
      names[id] = ["سارة", "كريم", "أحمد", "منة", "زياد"][i % 5];
    }
    var g;
    var ctx = {
      meId: "me", isHost: true,
      name: function (id) { return names[id] || ""; },
      send: function (msg) { action(g, "me", msg); },
      restart: function () { start(); },
      pickGame: function () { if (opts.onExit) opts.onExit(); }
    };
    function start() {
      g = init(ids, { names: names });
      g.players.forEach(function (p) { p.bot = p.id !== "me"; });
      if (root.__hf) root.__hf.midKey = ""; root.__hf = null;
      render(root, pub(g), priv(g, "me"), ctx);
    }
    var alive = true, raf = 0, last = 0;
    function frame(ts) {
      if (!alive) return;
      if (!last) last = ts;
      var dt = Math.min(120, ts - last);
      last = ts;
      tick(g, dt);
      render(root, pub(g), priv(g, "me"), ctx);
      raf = requestAnimationFrame(frame);
    }
    start();
    raf = requestAnimationFrame(frame);
    return {
      stop: function () { alive = false; cancelAnimationFrame(raf); },
      state: function () { return g; }
    };
  }

  window.LamhHarf = {
    type: "harf", name: "آخر حرف", icon: "🔤", line: "٢ لـ٨ لاعبين — كلمة بتبدأ بآخر حرف، ٣ جولات",
    minPlayers: 2, maxPlayers: 8, wantsTicks: true,
    init: init, action: action, tick: tick, pub: pub, priv: priv, render: render, solo: solo, drop: drop,
    _letterOk: letterOk, _norm: norm, _topics: TOPICS
  };
})();
