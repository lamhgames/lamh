/* tobes.js — لمه: توبيس كومبيت (٢ لـ٨ لاعبين)
   اللعبة بتختار حرف عشوائي، وكل اللاعبين بيكتبوا في نفس الوقت: اسم، حاجة،
   بلاد، حيوان، خضار — كله بيبدأ بالحرف ده. ٣٠ ثانية، وبعدها بنحسب النقط.
   ٥ جولات، وكل جولة حرف مختلف.

   التسامح في الحروف: حرف ناقص أو زايد أو مكانه حرف تاني بيتحسب، لأن الناس
   بتكتب بسرعة.

   مستقل لوحده: بيحقن الـ CSS بتاعه (tb-)، وبيشتغل في صفحة تجربة بـ LamhTobes.solo(root).
   نفس عقد الغرفة: init / action / tick / pub / priv / render. */
(function () {
  "use strict";

  var ROUND_MS = 30000, RESULT_MS = 0, ROUNDS = 5;
  var COLORS = ["#37d0a0", "#ff8a5b", "#6ba6ff", "#f4cf7a", "#c78bff", "#ff6a9c"];
  var CATS = [
    { key: "name", label: "اسم", icon: "👤" },
    { key: "thing", label: "حاجة", icon: "📦" },
    { key: "country", label: "بلاد", icon: "🌍" },
    { key: "animal", label: "حيوان", icon: "🐘" },
    { key: "veg", label: "خضار", icon: "🥕" }
  ];

  var NAMES = ["احمد","محمد","محمود","مصطفي","علي","عمر","خالد","يوسف","ابراهيم","حسن","حسين","كريم","طارق","سامي","هاني","وليد","ياسر","عمرو","انس","زياد","سيف","ادم","مالك","معاذ","عز","رامي","شريف","فادي","مينا","جورج","رمضان","سيد","اشرف","ايهاب","بهاء","تامر","جمال","حاتم","سعد","شادي","صابر","ضياء","عادل","فتحي","قاسم","كمال","لطفي","مجدي","نبيل","هشام","وجدي","يحيي","اسامة","بلال","تميم","حمزة","رضا","سليم","شوقي","صالح","فؤاد","قيس","مازن","نور","هيثم","وسام","ياسين","جابر","حمدي","زكي","صلاح","علاء","فريد","مروان","منصور","نادر","ناصر","وائل","ادهم","حازم","خليل","داوود","سعيد","شاكر","طلال","عبادة","قصي","فاطمة","عائشة","مريم","سارة","هبة","منى","سلمى","ياسمين","دينا","رانيا","شيماء","امنية","اسراء","هاجر","خديجة","زينب","رقية","اسماء","صفاء","ولاء","دعاء","ندى","رنا","ريم","لينا","ملك","جنى","تالا","ميرا","سما","جودي","حبيبة","رحمة","تقى","ثريا","جميلة","حنان","خلود","داليا","رشا","زهرة","سعاد","شروق","صباح","ضحى","عبير","غادة","فرح","قمر","كوثر","لمياء","مها","نهى","هدى","وفاء","يارا","امل","بسمة","تغريد","حسناء","خولة","رغد","زينة","سحر","شهد","علا","فاتن","كريمة","لبنى","مروة","نجوى","همسة","ورد","يمنى","اية","ايمان","بثينة","تسنيم","جهاد","حياة","رحاب","سلوى","سهام","شيرين","عفاف","فايزة","لطيفة","نرمين","هالة","مارينا","ماريان","بسنت"];

  var THINGS = ["كتاب","قلم","كوباية","موبايل","شنطة","كرسي","ترابيزة","باب","شباك","سرير","مرايا","ساعة","مفتاح","جزمة","قميص","بنطلون","طبق","معلقة","سكينة","شوكة","حلة","طاسة","تلاجة","غسالة","مروحة","تكييف","لمبة","كابل","شاحن","سماعة","تلفزيون","راديو","كنبة","سجادة","ستارة","مخدة","بطانية","ملاية","فوطة","صابونة","فرشاة","مشط","مقص","مسطرة","كراسة","استيكة","براية","حقيبة","محفظة","نظارة","قبعة","سلسلة","خاتم","برفان","منديل","طوب","شاكوش","مسمار","سلك","حبل","سطل","مكنسة","فنجان","بوتاجاز","فرن","ميكروويف","خلاط","كاتل","صينية","شمعة","كبريت","ولاعة","دباسة","جرس","بوصلة","تليسكوب","كاميرا","ريموت","بطارية","فيشة","ترمس","زجاجة","كوب","منشفة","شمسية","مظلة","سلم","منشار","مسامير","خريطة","دفتر","صندوق","عربية","عجلة","مروحية","صاروخ","ترابيزة"];

  var COUNTRIES = ["مصر","السعودية","اليمن","الاردن","سوريا","لبنان","العراق","فلسطين","ليبيا","تونس","الجزائر","المغرب","السودان","موريتانيا","الصومال","جيبوتي","الكويت","قطر","البحرين","عمان","الامارات","تركيا","ايران","باكستان","الهند","الصين","اليابان","كوريا","تايلاند","ماليزيا","اندونيسيا","الفلبين","فيتنام","روسيا","اوكرانيا","بولندا","المانيا","فرنسا","ايطاليا","اسبانيا","البرتغال","اليونان","هولندا","بلجيكا","سويسرا","النمسا","السويد","النرويج","الدنمارك","فنلندا","انجلترا","ايرلندا","امريكا","كندا","المكسيك","البرازيل","الارجنتين","تشيلي","بيرو","كولومبيا","فنزويلا","كوبا","نيجيريا","كينيا","اثيوبيا","غانا","السنغال","الكاميرون","اوغندا","تنزانيا","زامبيا","زيمبابوي","موزمبيق","انغولا","تشاد","مالي","النيجر","افغانستان","نيبال","بنغلاديش","سريلانكا","ميانمار","لاوس","منغوليا","كازاخستان","اوزبكستان","اذربيجان","جورجيا","ارمينيا","استراليا","نيوزيلندا","فيجي","قبرص","مالطا","البانيا","كرواتيا","صربيا","بلغاريا","رومانيا","المجر","التشيك","سلوفاكيا","سلوفينيا","استونيا","لاتفيا","ليتوانيا","بيلاروسيا","مولدوفا","البوسنة","مقدونيا","ايسلندا","لوكسمبورغ","موناكو","بوتان"];

  var ANIMALS = ["اسد","ارنب","بقرة","بطة","بغل","بومة","تمساح","تيس","ثور","ثعلب","جمل","جدي","حصان","حمار","حية","خروف","خنزير","ديك","دجاجة","ذئب","زرافة","سلحفاة","سمكة","سنجاب","شاة","صقر","ضفدع","طاووس","ظبي","راكون","رنة","عقرب","عنكبوت","غزال","فار","فرس","قطة","كلب","كركدن","كوالا","لاما","ماعز","نمر","نملة","نحلة","هدهد","وزغة","يعسوب","ببغاء","كنغر","باندا","دلفين","حوت","قرش","اخطبوط","نعامة","بجعة","غراب","حمامة","عصفور","صرصور","فراشة","خفاش","سحلية","حرباء","قرود","غوريلا","فيل","ضبع","سلحفاة","تمساح","ابو قردان","اروي","ببر","ثعبان","جاكوار","حجل","خنفساء","دودة","ذرة"];

  var VEG = ["طماطم","خيار","بصل","ثوم","جزر","بطاطس","باذنجان","كوسة","فلفل","ملفوف","كرنب","سبانخ","خس","جرجير","بقدونس","كزبرة","شبت","فجل","لفت","بنجر","قرنبيط","بروكلي","بامية","ملوخية","فاصوليا","لوبيا","بسلة","عدس","فول","حمص","ترمس","ذرة","شمندر","خرشوف","كرفس","شمر","رجلة","سلق","قرع","يام","توم","كابوتشا","راوند","زعتر","نعناع"];

  // حروف اللعب: شيلنا الأصعب (ث ذ ض ظ) عشان الجولة تبقى قابلة للعب
  var LETTERS = "ابتجحخدرزسشصطعغفقكلمنهوي".split("");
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
  var LISTS = { name: NAMES, thing: THINGS, country: COUNTRIES, animal: ANIMALS, veg: VEG };
  function wordsFor(k, letter) {
    var n = norm(letter);
    return (LISTS[k] || []).filter(function (w) {
      var x = norm(w);
      if (x.slice(0, 2) === "ال" && x.length > 3) x = x.slice(2);
      return x.charAt(0) === n;
    });
  }
  function freshLetters(n) {
    var pool = LETTERS.slice(), out = [];
    for (var i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  }

  /* ---- الحالة ------------------------------------------------------------- */
  function emptyRow() {
    var r = {};
    CATS.forEach(function (c) { r[c.key] = ""; });
    return r;
  }

  function init(ids, opts) {
    ids = ids || [];
    opts = opts || {};
    var names = opts.names || {};
    var players = ids.map(function (id, i) {
      return { id: id, name: names[id] || "", idx: i, score: 0, color: COLORS[i % COLORS.length] };
    });
    var letters = freshLetters(ROUNDS);
    var g = {
      type: "tobes", players: players, phase: "intro", round: 1, rounds: ROUNDS,
      letters: letters, letter: letters[0], answers: {}, submitted: {},
      left: ROUND_MS, result: null, botAt: {}, ticked: 0, checked: false
    };
    players.forEach(function (p) { g.answers[p.id] = emptyRow(); });
    return g;
  }

  function startRound(g) {
    g.phase = "fill";
    g.letter = g.letters[(g.round - 1) % g.letters.length];
    g.answers = {}; g.submitted = {}; g.botAt = {};
    g.left = ROUND_MS; g.result = null; g.checked = false;
    g.players.forEach(function (p) {
      g.answers[p.id] = emptyRow();
      if (p.bot) g.botAt[p.id] = rnd(4000, 22000);
    });
  }

  function score(g) {
    var rows = g.players.map(function (p) {
      var row = { pid: p.id, name: p.name, color: p.color, vals: {}, pts: {}, total: 0 };
      CATS.forEach(function (c) { row.vals[c.key] = (g.answers[p.id] || {})[c.key] || ""; row.pts[c.key] = 0; });
      return row;
    });
    CATS.forEach(function (cat) {
      var buckets = {};
      rows.forEach(function (r) {
        var v = String(r.vals[cat.key] || "").trim();
        if (!v || !letterOk(v, g.letter)) return;
        var k = norm(v).replace(/^ال/, "");
        (buckets[k] = buckets[k] || []).push(r);
      });
      rows.forEach(function (r) {
        var v = String(r.vals[cat.key] || "").trim();
        if (!v || !letterOk(v, g.letter)) return;
        var k = norm(v).replace(/^ال/, "");
        var dup = (buckets[k] || []).length > 1;
        r.pts[cat.key] = dup ? 10 : 15;
        r.total += r.pts[cat.key];
      });
    });
    rows.forEach(function (r) {
      g.players.forEach(function (p) { if (p.id === r.pid) p.score += r.total; });
    });
    g.result = { letter: g.letter, rows: rows, round: g.round };
    g.phase = "check";
    g.checked = true;
    g.left = 0;
  }

  function action(g, pid, msg) {
    if (!g || !msg) return false;
    if (msg.a === "start" && g.phase === "intro") { startRound(g); return true; }
    if (msg.a === "answers" && g.phase === "fill") {
      var row = g.answers[pid];
      if (!row) return false;
      var changed = false;
      CATS.forEach(function (c) {
        if (typeof msg.vals[c.key] === "string") {
          var v = msg.vals[c.key].slice(0, 24);
          if (row[c.key] !== v) { row[c.key] = v; changed = true; }
        }
      });
      return changed;
    }
    if (msg.a === "submit" && g.phase === "fill") {
      if (g.submitted[pid]) return false;
      if (msg.vals) {
        CATS.forEach(function (c) {
          if (typeof msg.vals[c.key] === "string") g.answers[pid][c.key] = msg.vals[c.key].slice(0, 24);
        });
      }
      g.submitted[pid] = true;
      var all = g.players.every(function (p) { return g.submitted[p.id]; });
      if (all) score(g);
      return true;
    }
    if (msg.a === "next" && g.phase === "check") {
      if (g.round >= g.rounds) { g.phase = "done"; return true; }
      g.round++;
      startRound(g);
      return true;
    }
    return false;
  }

  function botFill(g, pid) {
    var row = g.answers[pid] || emptyRow();
    CATS.forEach(function (c) {
      if (row[c.key]) return;
      var pool = wordsFor(c.key, g.letter);
      if (!pool.length || Math.random() < 0.1) { row[c.key] = ""; return; }
      row[c.key] = pick(pool);
    });
    g.answers[pid] = row;
    g.submitted[pid] = true;
  }

  function tick(g, dtMs) {
    if (!g) return false;
    var dt = Math.min(200, dtMs || 0);
    g.ticked += dt;
    if (g.phase !== "fill") return false;
    g.left -= dt;
    var pending = false;
    g.players.forEach(function (p) {
      if (!p.bot || g.submitted[p.id]) return;
      pending = true;
      g.botAt[p.id] = (g.botAt[p.id] || 5000) - dt;
      if (g.botAt[p.id] <= 0) botFill(g, p.id);
    });
    if (g.left <= 0) { g.left = 0; score(g); return true; }
    var all = g.players.every(function (p) { return g.submitted[p.id]; });
    if (all && !pending) { score(g); return true; }
    return pending || g.left < ROUND_MS;
  }

  /* لاعب خرج: بنشيله هو وإجاباته. لو فضل أقل من اتنين اللعبة بتخلص. */
  function drop(g, id) {
    if (!g || !g.players) return false;
    var n = g.players.length;
    g.players = g.players.filter(function (p) { return p.id !== id; });
    if (g.players.length === n) return false;
    delete g.answers[id];
    delete g.submitted[id];
    if (g.players.length < 2) { g.phase = "done"; return true; }
    var all = g.players.every(function (p) { return g.submitted[p.id]; });
    if (g.phase === "fill" && all) score(g);
    return true;
  }

  function pub(g) {
    return {
      type: "tobes", phase: g.phase, round: g.round, rounds: g.rounds,
      letter: g.letter, left: Math.max(0, Math.round(g.left)),
      result: g.result,
      players: g.players.map(function (p) {
        return {
          id: p.id, name: p.name, score: p.score, color: p.color, idx: p.idx,
          bot: p.bot ? 1 : 0, done: g.submitted[p.id] ? 1 : 0
        };
      })
    };
  }

  function priv(g, pid) {
    var p = null;
    g.players.forEach(function (x) { if (x.id === pid) p = x; });
    return {
      me: p ? p.idx : 0,
      row: g.answers[pid] ? JSON.parse(JSON.stringify(g.answers[pid])) : emptyRow(),
      submitted: !!g.submitted[pid]
    };
  }

  /* ---- الستايل ------------------------------------------------------------ */
  var CSS = [
    ".tb-wrap{direction:rtl;font-family:GT America,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#eef3f8;display:flex;flex-direction:column;gap:10px}",
    ".tb-top{display:flex;gap:6px;flex-wrap:wrap}",
    ".tb-chip{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);border-radius:999px;padding:5px 11px;font-size:12px;color:rgba(255,255,255,.72)}",
    ".tb-chip b{color:#8ef0c4}",
    ".tb-timer{margin-inline-start:auto;font-weight:700}",
    ".tb-timer.is-low{background:rgba(255,90,90,.18);border-color:rgba(255,120,110,.5);color:#ffb4a8}",
    ".tb-board{position:relative;background:#0d151f;border:1px solid rgba(255,255,255,.08);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:12px;min-height:380px}",
    ".tb-hero{display:flex;align-items:center;gap:12px;background:radial-gradient(120% 100% at 100% 0%,rgba(55,208,160,.16),rgba(255,255,255,.02));border:1px solid rgba(55,208,160,.22);border-radius:18px;padding:10px 14px}",
    ".tb-letter{font-size:58px;font-weight:700;line-height:1;color:#8ef0c4;min-width:70px;text-align:center;text-shadow:0 6px 24px rgba(55,208,160,.3)}",
    ".tb-heroside{display:flex;flex-direction:column;gap:4px;font-size:12px;color:rgba(255,255,255,.6);flex:1}",
    ".tb-heroside b{color:#eef3f8;font-size:13px}",
    ".tb-done{display:flex;gap:4px;flex-wrap:wrap}",
    ".tb-who{font-size:10.5px;background:rgba(55,208,160,.18);color:#8ef0c4;border-radius:999px;padding:2px 8px}",
    ".tb-who.is-wait{background:rgba(255,255,255,.07);color:rgba(255,255,255,.55)}",
    ".tb-bar{height:6px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}",
    ".tb-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#37d0a0,#8ef0c4)}",
    ".tb-bar.is-low i{background:linear-gradient(90deg,#ff6a5a,#ffb4a8)}",
    ".tb-fields{display:flex;flex-direction:column;gap:7px}",
    ".tb-f{display:flex;align-items:center;gap:8px}",
    ".tb-f label{flex:0 0 62px;font-size:12.5px;color:rgba(255,255,255,.62);display:flex;align-items:center;gap:5px}",
    ".tb-f label i{font-style:normal;font-size:15px}",
    ".tb-in{flex:1;min-height:46px;border-radius:13px;border:1px solid rgba(255,255,255,.13);background:rgba(255,255,255,.05);color:#eef3f8;font:inherit;font-size:16px;padding:0 12px;text-align:start}",
    ".tb-in:focus{outline:none;border-color:rgba(55,208,160,.6)}",
    ".tb-in[disabled]{opacity:.55}",
    ".tb-actions{display:flex;gap:8px}",
    ".tb-btn{flex:1;min-height:48px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#eef3f8;font:inherit;font-size:15px;font-weight:700;cursor:pointer}",
    ".tb-btn.is-main{background:#1c8a68;border-color:#37d0a0;color:#04120a}",
    ".tb-btn[disabled]{opacity:.45}",
    ".tb-mid{position:fixed;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;pointer-events:auto;background:rgba(4,8,12,.62);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}",
    ".tb-scroll{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:1px}",
    ".tb-card{pointer-events:auto;background:rgba(8,14,20,.97);border:1px solid rgba(255,255,255,.14);border-radius:18px;padding:14px;width:100%;max-width:360px;max-height:86dvh;overflow:auto;display:flex;flex-direction:column;gap:9px;box-shadow:0 18px 44px rgba(0,0,0,.5);text-align:center}",
    ".tb-card h3{margin:0;font-size:16px}",
    ".tb-card p{margin:0;font-size:12.5px;line-height:1.8;color:rgba(255,255,255,.66)}",
    ".tb-rules{text-align:start;font-size:12.5px;line-height:1.95;color:rgba(255,255,255,.74)}",
    ".tb-rules b{color:#8ef0c4}",
    ".tb-pr{background:rgba(255,255,255,.05);border-radius:12px;padding:8px 10px;display:flex;flex-direction:column;gap:4px;text-align:start}",
    ".tb-prh{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700}",
    ".tb-prh i{width:8px;height:8px;border-radius:50%}",
    ".tb-prh b{margin-inline-start:auto;color:#8ef0c4;font-size:12px;direction:ltr}",
    ".tb-ans{display:flex;align-items:center;gap:6px;font-size:11.5px;color:rgba(255,255,255,.75)}",
    ".tb-ans span:first-child{flex:0 0 46px;color:rgba(255,255,255,.45)}",
    ".tb-ans .v{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".tb-ans .pt{font-weight:700;color:#8ef0c4;font-size:11px;direction:ltr}",
    ".tb-ans .pt.is-bad{color:#ffb4a8}",
    ".tb-ans.is-bad .v{color:#ffb4a8;text-decoration:line-through}",
    ".tb-row{display:flex;align-items:center;gap:8px;font-size:13px;background:rgba(255,255,255,.05);border-radius:11px;padding:7px 10px}",
    ".tb-row i{width:9px;height:9px;border-radius:50%}",
    ".tb-row b{margin-inline-start:auto;color:#8ef0c4;font-size:12px}"
  ].join("\n");

  function ensureCss() {
    if (document.getElementById("tb-css")) return;
    var s = document.createElement("style");
    s.id = "tb-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build(root, ctx) {
    ensureCss();
    root.innerHTML =
      '<div class="tb-wrap">' +
        '<div class="tb-top">' +
          '<span class="tb-chip tb-round">جولة <b>1</b>/5</span>' +
          '<span class="tb-chip tb-timer"><b>30</b>ث</span>' +
        '</div>' +
        '<div class="tb-board">' +
          '<div class="tb-hero"><div class="tb-letter">—</div><div class="tb-heroside"><small>الحرف المطلوب</small><b class="tb-lettername">—</b><div class="tb-done"></div></div></div>' +
          '<div class="tb-bar"><i></i></div>' +
          '<div class="tb-fields"></div>' +
          '<div class="tb-actions"><button type="button" class="tb-btn is-main tb-submit">خلصت</button></div>' +
          '<div class="tb-mid"></div>' +
        '</div>' +
      '</div>';
    var inst = {
      root: root, ctx: ctx,
      roundEl: root.querySelector(".tb-round"),
      timerEl: root.querySelector(".tb-timer"),
      letterEl: root.querySelector(".tb-letter"),
      letterName: root.querySelector(".tb-lettername"),
      doneEl: root.querySelector(".tb-done"),
      barEl: root.querySelector(".tb-bar"),
      barIn: root.querySelector(".tb-bar i"),
      fieldsEl: root.querySelector(".tb-fields"),
      submitBtn: root.querySelector(".tb-submit"),
      mid: root.querySelector(".tb-mid"),
      inputs: {}, draft: emptyRow(), syncKey: "", midKey: "", sendTimer: 0
    };
    CATS.forEach(function (c) {
      var row = document.createElement("div");
      row.className = "tb-f";
      row.innerHTML = '<label for="tb-' + c.key + '"><i>' + c.icon + "</i>" + c.label + "</label>" +
        '<input class="tb-in" id="tb-' + c.key + '" data-k="' + c.key + '" type="text" maxlength="24" autocomplete="off" placeholder="' + c.label + ' بـ…">';
      var inp = row.querySelector("input");
      inp.addEventListener("input", function () {
        inst.draft[c.key] = inp.value;
        clearTimeout(inst.sendTimer);
        inst.sendTimer = setTimeout(flush, 700);
      });
      inst.fieldsEl.appendChild(row);
      inst.inputs[c.key] = inp;
    });
    function flush() {
      if (!inst.ctx.send) return;
      inst.ctx.send({ a: "answers", vals: inst.draft });
    }
    inst.mid.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
      if (!b) return;
      // مهم: الغرفة كمان بتسمع أي [data-act] جوه الشاشة (عشان أزرار اللوبي).
      // من غير stopPropagation، دوسة «يلا نبدأ» كانت بتوصل للغرفة تعيد تشغيل
      // اللعبة من الأول بدل ما تبدأ الجولة.
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute("data-act");
      if (act === "start" || act === "next") { if (inst.ctx.send) inst.ctx.send({ a: act }); }
      else if (act === "again") { if (inst.ctx.restart) inst.ctx.restart(); }
      else if (inst.ctx.pickGame) inst.ctx.pickGame();
    });
    inst.submitBtn.addEventListener("click", function (e) {
      e.preventDefault();
      if (!inst.ctx.send) return;
      inst.ctx.send({ a: "submit", vals: inst.draft });
    });
    root.__tb = inst;
    return inst;
  }

  /* ---- الشاشة ------------------------------------------------------------- */
  function render(root, st, pd, ctx) {
    var inst = root.__tb;
    if (!inst || !inst.form || !inst.fieldsEl.isConnected) inst = build(root, ctx || {});
    inst.ctx = ctx || inst.ctx || {};
    if (!st) return;

    var host = inst.ctx.isHost !== false;
    var filling = st.phase === "fill";
    var submitted = !!(pd && pd.submitted);

    inst.roundEl.innerHTML = "جولة <b>" + Math.min(st.round, st.rounds) + "</b>/" + st.rounds;
    inst.letterEl.textContent = st.letter || "—";
    inst.letterName.textContent = st.letter ? "الحرف «" + st.letter + "»" : "—";

    var secs = Math.ceil(st.left / 1000);
    inst.timerEl.innerHTML = filling ? "<b>" + secs + "</b>ث" : (st.phase === "check" ? "النتيجة" : "—");
    inst.timerEl.classList.toggle("is-low", filling && secs <= 6);
    inst.barEl.classList.toggle("is-low", secs <= 6);
    inst.barIn.style.width = Math.max(0, Math.min(100, (st.left / ROUND_MS) * 100)) + "%";

    inst.doneEl.innerHTML = st.players.map(function (p) {
      return '<span class="tb-who' + (p.done ? "" : " is-wait") + '">' + esc(p.name) + (p.done ? " ✓" : "") + "</span>";
    }).join("");

    // مزامنة الخانات مع اللي عندي (مش كل فريم، عشان الكتابة متتعبش)
    var syncKey = st.phase + ":" + st.round + ":" + (submitted ? 1 : 0);
    if (syncKey !== inst.syncKey) {
      inst.syncKey = syncKey;
      if (pd && pd.row) inst.draft = JSON.parse(JSON.stringify(pd.row));
      CATS.forEach(function (c) {
        inst.inputs[c.key].value = inst.draft[c.key] || "";
        inst.inputs[c.key].disabled = !filling || submitted;
      });
      inst.submitBtn.disabled = !filling || submitted;
      inst.submitBtn.textContent = submitted ? "خلصت ✓" : "خلصت";
      if (filling && !submitted) {
        var first = inst.inputs[CATS[0].key];
        try { first.focus(); } catch (e) {}
      }
    }

    var key = st.phase + ":" + st.round + ":" + (st.result ? "r" : "");
    if (key !== inst.midKey) {
      inst.midKey = key;
      if (st.phase === "intro") {
        inst.mid.innerHTML = '<div class="tb-card"><h3>توبيس كومبيت</h3>' +
          '<div class="tb-rules">' +
          "١. اللعبة بتختار <b>حرف عشوائي</b> — مش اللاعبين.<br>" +
          "٢. كل واحد يكتب: <b>اسم، حاجة، بلاد، حيوان، خضار</b> كلهم بالحرف ده.<br>" +
          "٣. معاكم <b>٣٠ ثانية</b> في كل جولة، وبعدها بنحسب النقط.<br>" +
          "٤. إجابة صح ومحدش كتبها: <b>١٥</b> — نفس إجابة حد تاني: <b>١٠</b> — غلط: صفر.<br>" +
          "٥. الحرف لو ناقص أو زايد أو مكانه حرف تاني، بنحسبها عادي.<br>" +
          "٦. <b>٥ جولات</b>، وكل جولة حرف مختلف." +
          "</div>" +
          (host ? '<div class="tb-actions"><button type="button" class="tb-btn is-main" data-act="start">يلا نبدأ</button></div>'
                : "<p>استنى المضيف يبدأ…</p>") +
          "</div>";
      } else if (st.phase === "check" && st.result) {
        var res = st.result;
        var body = res.rows.map(function (r) {
          var lines = CATS.map(function (c) {
            var v = r.vals[c.key] || "";
            var pts = r.pts[c.key] || 0;
            return '<div class="tb-ans' + (v && !pts ? " is-bad" : "") + '">' +
              "<span>" + c.label + "</span>" +
              '<span class="v">' + (v ? esc(v) : "—") + "</span>" +
              '<span class="pt' + (pts ? "" : " is-bad") + '">' + (v ? (pts ? "+" + pts : "٠") : "") + "</span></div>";
          }).join("");
          return '<div class="tb-pr"><div class="tb-prh"><i style="background:' + r.color + '"></i>' + esc(r.name) +
            "<b>+" + r.total + "</b></div>" + lines + "</div>";
        }).join("");
        inst.mid.innerHTML = '<div class="tb-card"><h3>نتيجة الجولة — حرف «' + esc(res.letter) + '»</h3><div class="tb-scroll">' + body + '</div>' +
          (host ? '<div class="tb-actions"><button type="button" class="tb-btn is-main" data-act="next">' +
                  (st.round >= st.rounds ? "النتيجة النهائية" : "الجولة اللي بعدها") + "</button></div>"
                : "<p>استنى المضيف…</p>") +
          "</div>";
      } else if (st.phase === "done") {
        var sorted = st.players.slice().sort(function (a, b) { return b.score - a.score; });
        inst.mid.innerHTML = '<div class="tb-card"><h3>خلصت — ' + esc(sorted[0] ? sorted[0].name : "") + " كسب 🏆</h3><div class=\"tb-scroll\">" +
          sorted.map(function (p, i) {
            return '<div class="tb-row"><i style="background:' + p.color + '"></i>' + (i + 1) + ". " + esc(p.name) + "<b>" + p.score + "</b></div>";
          }).join("") + "</div>" +
          (host ? '<div class="tb-actions"><button type="button" class="tb-btn is-main" data-act="again">العب تاني</button>' +
                  '<button type="button" class="tb-btn" data-act="pick">اختار لعبة</button></div>'
                : "<p>استنى المضيف: يلعب تاني أو يختار لعبة تانية</p>") +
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
      if (root.__tb) root.__tb.midKey = "", root.__tb.syncKey = "";
      root.__tb = null;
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

  window.LamhTobes = {
    type: "tobes", name: "توبيس كومبيت", icon: "🚌", line: "٢ لـ٨ لاعبين — حرف عشوائي و٥ خانات، ٥ جولات",
    minPlayers: 2, maxPlayers: 8, wantsTicks: true,
    init: init, action: action, tick: tick, pub: pub, priv: priv, render: render, solo: solo, drop: drop,
    _letterOk: letterOk, _norm: norm
  };
})();
