/* race.js — لمه: سباق العربيات (٢ لـ٦ لاعبين)
   سباق ٢D من فوق، كل لاعب ليه عربية، وأول واحد يخلص اللفات هو اللي يكسب.
   معاه ٣ قدرات: نيترو، زيت، درع.

   الملف ده مستقل لوحده: بيحقن الـ CSS بتاعه (كل الكلاسات بـ rc-)، وبيشتغل
   لوحده في صفحة تجربة عن طريق LamhRace.solo(root).
   ولما يتحط في الغرفة، الغرفة بتستخدم نفس العقد اللي غمزة بتستخدمه:
     init(ids) -> g      // حالة اللعبة كلها عند المضيف
     action(g, pid, msg) // رسالة من لاعب، بترجع true لو الحالة اتغيرت
     tick(g, dtMs)       // ساعة اللعبة (المضيف بس هو اللي بينادي عليها)
     pub(g) / priv(g,pid) // اللي بيتبعت للكل / اللي بيتبعت للاعب لوحده
     render(root, st, priv, ctx) // الرسم
*/
(function () {
  "use strict";

  var W = 300;              // عرض الطريق (نصف القطر 150)
  var HALF = W / 2;
  var LAPS = 3;
  var N = 240;              // عدد نقاط خط المنتصف
  var CAR_R = 20;
  var COUNTDOWN = 3.2;      // ثواني العد التنازلي
  var COLORS = ["#37d0a0", "#ff8a5b", "#6ba6ff", "#f4cf7a", "#c78bff", "#ff6a9c"];
  var ABIL = {
    boost:  { key: "boost",  name: "نيترو", icon: "⚡", cd: 9,  dur: 2.2 },
    oil:    { key: "oil",    name: "زيت",   icon: "🛢", cd: 8,  dur: 0 },
    shield: { key: "shield", name: "درع",   icon: "🛡", cd: 12, dur: 4.5 }
  };

  /* ---- خط المنتصف ---------------------------------------------------------
     حلقة مقفولة بتتموّج شوية (مش بيضاوي ممل) — بنحسبها مرة واحدة. */
  var TRACK = (function () {
    var pts = [], i, a, r;
    for (i = 0; i < N; i++) {
      a = (i / N) * Math.PI * 2;
      r = 1 + 0.155 * Math.sin(3 * a) + 0.065 * Math.cos(5 * a);
      pts.push({ x: Math.cos(a) * 1020 * r, y: Math.sin(a) * 630 * r });
    }
    var cum = [0], total = 0;
    for (i = 1; i <= N; i++) {
      var p = pts[i - 1], q = pts[i % N];
      total += Math.hypot(q.x - p.x, q.y - p.y);
      cum.push(total);
    }
    return { pts: pts, cum: cum, total: total };
  })();

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  /* أقرب نقطة على خط المنتصف. بنبدأ البحث من آخر مكان كانت فيه العربية
     (±14 نقطة) عشان الحساب يفضل رخيص في كل فريم. */
  function nearest(x, y, hint) {
    var best = 1e9, bi = 0, bt = 0, i, j, p, q, dx, dy, t, d2, len2;
    var from = hint == null ? 0 : hint - 14, to = hint == null ? N - 1 : hint + 14;
    for (i = from; i <= to; i++) {
      j = ((i % N) + N) % N;
      p = TRACK.pts[j]; q = TRACK.pts[(j + 1) % N];
      dx = q.x - p.x; dy = q.y - p.y; len2 = dx * dx + dy * dy || 1;
      t = clamp(((x - p.x) * dx + (y - p.y) * dy) / len2, 0, 1);
      d2 = (x - (p.x + dx * t)) * (x - (p.x + dx * t)) + (y - (p.y + dy * t)) * (y - (p.y + dy * t));
      if (d2 < best) { best = d2; bi = j; bt = t; }
    }
    return { i: bi, t: bt, d: Math.sqrt(best), s: TRACK.cum[bi] + bt * (TRACK.cum[bi + 1] - TRACK.cum[bi]) };
  }

  function pointAt(i, t) {
    var p = TRACK.pts[i], q = TRACK.pts[(i + 1) % N];
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
  }
  function angleAt(i) {
    var p = TRACK.pts[i], q = TRACK.pts[(i + 1) % N];
    return Math.atan2(q.y - p.y, q.x - p.x);
  }
  /* انحناء المسار عند نقطة — البوت بيستخدمه عشان يعرف امتى يفتح النيترو */
  function curveAt(i) {
    var a1 = angleAt((i - 6 + N) % N), a2 = angleAt((i + 6) % N);
    var d = Math.abs(((a2 - a1 + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    return d;
  }


  /* نقطة على المسار بمسافة من بداية اللفة (بتاعة خط البداية) */
  function pointAtS(s) {
    s = ((s % TRACK.total) + TRACK.total) % TRACK.total;
    var i = 0;
    while (i < N - 1 && TRACK.cum[i + 1] < s) i++;
    var seg = (TRACK.cum[i + 1] - TRACK.cum[i]) || 1;
    var t = (s - TRACK.cum[i]) / seg;
    var p = pointAt(i, t), ang = angleAt(i);
    return { x: p.x + Math.cos(ang + Math.PI / 2) * 0, y: p.y, a: ang, i: i };
  }

  /* ديكور بره الطريق — شجر وحجارة، بيتحسب مرة واحدة */
  var DECOR = (function () {
    var out = [], tries = 0;
    while (out.length < 90 && tries < 6000) {
      tries++;
      var x = rnd(-1300, 1300), y = rnd(-900, 900);
      var n = nearest(x, y, null);
      if (n.d > HALF + 130) out.push({ x: x, y: y, r: rnd(16, 38), t: Math.random() });
    }
    return out;
  })();

  /* ---- الحالة ------------------------------------------------------------- */
  function makeCar(id, idx, name) {
    // كل العربيات بتصطف ورا خط البداية في صفين
    var s0 = TRACK.total - (40 + idx * 78);
    var pt = pointAtS(s0);
    var lane = (idx % 2 ? 1 : -1) * 44;
    return {
      id: id, name: name || "", idx: idx, color: COLORS[idx % COLORS.length],
      x: pt.x + Math.cos(pt.a + Math.PI / 2) * lane,
      y: pt.y + Math.sin(pt.a + Math.PI / 2) * lane,
      a: pt.a, v: 0,
      s: s0, dist: 0, lap: 0, si: pt.i, prog: 0,
      boost: 0, shield: 0, spin: 0, slip: 0,
      cd: { boost: 0, oil: 0, shield: 0 },
      steer: 0, sv: 0, slow: 1, offroad: false, outT: 0, finished: false, place: 0,
      bot: false, botT: 0, botBoost: rnd(1, 5), botOil: rnd(2, 7), botLane: rnd(-45, 45)
    };
  }

  function init(ids, opts) {
    ids = ids || [];
    opts = opts || {};
    var g = {
      type: "race", phase: "countdown", t: 0, cd: COUNTDOWN, laps: LAPS,
      cars: ids.map(function (id, i) { return makeCar(id, i, (opts.names || {})[id]); }),
      oil: [], winner: null, order: [], startedAt: 0, tickCount: 0
    };
    return g;
  }

  function carOf(g, pid) {
    for (var i = 0; i < g.cars.length; i++) if (g.cars[i].id === pid) return g.cars[i];
    return null;
  }

  function action(g, pid, msg) {
    if (!g || !msg) return false;
    var c = carOf(g, pid);
    if (!c) return false;
    var a = msg.a;
    if (a === "steer") {
      var v = msg.v > 0 ? 1 : (msg.v < 0 ? -1 : 0);
      if (c.steer === v) return false;
      c.steer = v;
      return true;
    }
    if (a === "use") {
      var k = msg.k;
      if (!ABIL[k] || c.cd[k] > 0 || g.phase !== "run" || c.finished) return false;
      c.cd[k] = ABIL[k].cd;
      if (k === "boost") { c.boost = ABIL.boost.dur; }
      else if (k === "shield") { c.shield = ABIL.shield.dur; }
      else if (k === "oil") {
        // الزيت بيتحط ورا العربية شوية
        g.oil.push({ x: c.x - Math.cos(c.a) * 46, y: c.y - Math.sin(c.a) * 46, r: 38, owner: c.id, t: 14 });
      }
      return true;
    }
    if (a === "again") { return false; }   // الغرفة هي اللي بتعيد اللعب
    return false;
  }

  /* ---- الحركة ------------------------------------------------------------- */
  function drive(c, dt, g) {
    var maxV = 640, acc = 430;
    if (c.offroad) { maxV = 250; acc = 170; }
    if (c.boost > 0) { maxV *= 1.55; acc *= 1.7; }
    if (c.slow < 1) { maxV *= c.slow; acc *= c.slow; }
    if (c.spin > 0) { maxV *= 0.35; acc *= 0.5; }
    if (c.slip > 0) { maxV *= 0.6; }

    c.v += acc * dt;
    if (c.v > maxV) c.v = maxV;
    if (c.v < 0) c.v = 0;

    var grip = c.spin > 0 ? 0.35 : 1;
    c.sv += (c.steer - c.sv) * Math.min(1, dt * 10);
    var turn = 2.25 * grip * clamp(c.v / 220, 0.12, 1) * dt;
    if (c.spin > 0) c.a += (Math.random() - 0.5) * 7 * dt;
    c.a += c.sv * turn;

    c.x += Math.cos(c.a) * c.v * dt;
    c.y += Math.sin(c.a) * c.v * dt;

    var near = nearest(c.x, c.y, c.si);
    c.si = near.i;
    c.offroad = near.d > HALF + 6;
    if (c.offroad && c.v > 120) c.v -= 200 * dt;

    // لو العربية ضاعت بره الطريق: بنرجّعها لأقرب نقطة عليه (زي ما أي لعبة
    // عربيات بتعمل) بدل ما تفضل ماشية في الفراغ.
    if (near.d > HALF + 150) {
      c.outT += dt;
      if (c.outT > 2.2) {
        var back = pointAtS(c.s);
        c.x = back.x; c.y = back.y; c.a = back.a; c.v = 150;
        c.spin = 0; c.outT = 0;
      }
    } else c.outT = 0;

    // المسافة اللي العربية قطعتها على المسار — اللفة بتتحسب لما بنعدّي
    // خط البداية، مش من رقم أقرب نقطة (ده كان بيرجّع لفات وهمية).
    var d = near.s - c.s;
    if (d < -TRACK.total / 2) d += TRACK.total;
    else if (d > TRACK.total / 2) d -= TRACK.total;
    if (Math.abs(d) < 700) { c.dist += d; c.s = near.s; }
    c.lap = Math.max(0, Math.floor(c.dist / TRACK.total));
    c.prog = c.dist / TRACK.total;
    if (!c.finished && c.dist >= LAPS * TRACK.total) {
      c.finished = true;
      if (!g.winner) { g.winner = c.id; }
    }
    if (c.boost > 0) c.boost = Math.max(0, c.boost - dt);
    if (c.shield > 0) c.shield = Math.max(0, c.shield - dt);
    if (c.spin > 0) c.spin = Math.max(0, c.spin - dt);
    if (c.slip > 0) c.slip = Math.max(0, c.slip - dt);
    for (var k in c.cd) if (c.cd[k] > 0) c.cd[k] = Math.max(0, c.cd[k] - dt);
  }

  function hit(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1;
    if (d > CAR_R * 2) return;
    var nx = dx / d, ny = dy / d, push = (CAR_R * 2 - d) / 2;
    a.x -= nx * push; a.y -= ny * push;
    b.x += nx * push; b.y += ny * push;
    if (a.shield > 0 && b.shield <= 0) { b.v *= 0.55; b.spin = Math.max(b.spin, 0.7); }
    if (b.shield > 0 && a.shield <= 0) { a.v *= 0.55; a.spin = Math.max(a.spin, 0.7); }
    if (a.shield <= 0 && b.shield <= 0) { a.v *= 0.9; b.v *= 0.9; }
  }

  /* ---- البوتات (لصفحة التجربة بس — في الغرفة كل اللاعبين ناس) -------------- */
  function botThink(c, g, dt) {
    c.botT -= dt;
    var look = clamp(10 + c.v / 55, 10, 26);
    var ti = (c.si + Math.round(look)) % N;
    var p = pointAt(ti, 0), ang = angleAt(c.si);
    var tx = p.x + Math.cos(ang + Math.PI / 2) * c.botLane;
    var ty = p.y + Math.sin(ang + Math.PI / 2) * c.botLane;
    var want = Math.atan2(ty - c.y, tx - c.x);
    var diff = ((want - c.a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    c.steer = clamp(diff * 2.4, -1, 1);
    c.slow = clamp(1 - Math.abs(diff) * 0.75, 0.5, 1);

    if (c.botT <= 0) {
      c.botT = 0.4;
      c.botBoost -= 0.4; c.botOil -= 0.4;
      if (c.botBoost <= 0 && c.cd.boost <= 0 && curveAt((c.si + 10) % N) < 0.22) {
        action(g, c.id, { a: "use", k: "boost" }); c.botBoost = rnd(6, 12);
      }
      if (c.botOil <= 0 && c.cd.oil <= 0) {
        var near = null;
        g.cars.forEach(function (o) {
          if (o.id === c.id) return;
          var d = Math.hypot(o.x - c.x, o.y - c.y);
          if (d < 300 && o.prog > c.prog - 0.02) near = o;
        });
        if (near || Math.random() < 0.25) { action(g, c.id, { a: "use", k: "oil" }); c.botOil = rnd(7, 14); }
      }
      if (c.cd.shield <= 0 && Math.random() < 0.12) { action(g, c.id, { a: "use", k: "shield" }); }
      if (Math.random() < 0.05) c.botLane = clamp(c.botLane + rnd(-25, 25), -55, 55);
    }
  }

  function tick(g, dtMs) {
    if (!g) return false;
    var dt = clamp(dtMs / 1000, 0, 0.1);
    if (g.phase === "countdown") {
      g.cd -= dt;
      g.cars.forEach(function (c) { c.steer = c.bot ? 0 : c.steer; });
      if (g.cd <= 0) { g.phase = "run"; g.cd = 0; g.startedAt = g.t; }
      g.t += dt;
      return true;
    }
    if (g.phase !== "run") { g.t += dt; return false; }
    g.t += dt; g.tickCount++;

    var i, j, c;
    for (i = 0; i < g.cars.length; i++) {
      c = g.cars[i];
      if (c.bot) botThink(c, g, dt);
      if (!c.finished) drive(c, dt, g);
    }
    // تصادم
    for (i = 0; i < g.cars.length; i++)
      for (j = i + 1; j < g.cars.length; j++) hit(g.cars[i], g.cars[j]);

    // زيت
    for (i = 0; i < g.oil.length; i++) {
      var o = g.oil[i];
      o.t -= dt;
      if (o.t <= 0) { g.oil.splice(i, 1); i--; continue; }
      for (j = 0; j < g.cars.length; j++) {
        c = g.cars[j];
        if (c.id === o.owner || c.shield > 0 || c.spin > 0) continue;
        if (Math.hypot(c.x - o.x, c.y - o.y) < o.r + CAR_R * 0.6) {
          c.spin = Math.max(c.spin, 1.15);
          c.v *= 0.45;
          o.t = Math.min(o.t, 1.2);
        }
      }
    }

    // الترتيب
    var sorted = g.cars.slice().sort(function (a, b) {
      if (a.finished && b.finished) return a.prog - b.prog;
      if (a.finished) return -1;
      if (b.finished) return 1;
      return b.prog - a.prog;
    });
    sorted.forEach(function (cc, k) { cc.place = k + 1; });
    g.order = sorted.map(function (cc) { return cc.id; });

    if (g.winner) { g.phase = "done"; g.cd = 0; }
    return true;
  }

  /* لاعب خرج من الغرفة: بنشيل عربيته. لو فضل أقل من اتنين، السباق بيخلص. */
  function drop(g, id) {
    if (!g || !g.cars) return false;
    var n = g.cars.length;
    g.cars = g.cars.filter(function (c) { return c.id !== id; });
    if (g.cars.length === n) return false;
    if (g.cars.length < 2 && g.phase !== "done") {
      g.phase = "done";
      g.winner = g.cars[0] ? g.cars[0].id : null;
      g.order = g.cars.map(function (c) { return c.id; });
    }
    return true;
  }

  function pub(g) {
    return {
      type: "race", phase: g.phase, cd: g.cd, laps: g.laps, t: g.t,
      winner: g.winner, order: g.order,
      oil: g.oil.map(function (o) { return { x: Math.round(o.x), y: Math.round(o.y), r: o.r }; }),
      cars: g.cars.map(function (c) {
        return {
          id: c.id, name: c.name, color: c.color, idx: c.idx,
          x: Math.round(c.x), y: Math.round(c.y), a: Math.round(c.a * 100) / 100,
          v: Math.round(c.v), lap: c.lap, place: c.place,
          boost: c.boost > 0 ? 1 : 0, shield: c.shield > 0 ? 1 : 0, spin: c.spin > 0 ? 1 : 0,
          off: c.offroad ? 1 : 0, fin: c.finished ? 1 : 0
        };
      })
    };
  }

  function priv(g, pid) {
    var c = carOf(g, pid);
    if (!c) return {};
    return {
      me: c.idx,
      cd: { boost: Math.ceil(c.cd.boost * 10) / 10, oil: Math.ceil(c.cd.oil * 10) / 10, shield: Math.ceil(c.cd.shield * 10) / 10 },
      lap: c.lap, place: c.place, v: Math.round(c.v)
    };
  }

  /* ---- الستايل (كله بـ rc- عشان ميتعارضش مع أي حاجة) ---------------------- */
  var CSS = [
    ".rc-wrap{direction:rtl;font-family:GT America,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#eef3f8}",
    ".rc-stage{position:relative;width:100%;height:min(72vh,620px);min-height:380px;border-radius:20px;overflow:hidden;background:#08130d;border:1px solid rgba(255,255,255,.08);touch-action:none;user-select:none;-webkit-user-select:none}",
    ".rc-stage.is-full{height:100dvh;border-radius:0;border:0}",
    ".rc-canvas{position:absolute;inset:0;width:100%;height:100%;display:block}",
    ".rc-hud{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:10px}",
    ".rc-top{display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap}",
    ".rc-chip{background:rgba(6,12,18,.72);border:1px solid rgba(255,255,255,.12);border-radius:999px;padding:5px 11px;font-size:12px;font-weight:700;white-space:nowrap}",
    ".rc-chip b{color:#8ef0c4}",
    ".rc-order{margin-top:6px;display:flex;flex-direction:column;gap:3px;max-width:52%}",
    ".rc-ord{display:flex;align-items:center;gap:6px;font-size:11px;background:rgba(6,12,18,.6);border-radius:8px;padding:2px 7px;line-height:1.5}",
    ".rc-ord i{width:7px;height:7px;border-radius:50%;flex:0 0 auto}",
    ".rc-ord span{opacity:.75}",
    ".rc-ord.is-me{background:rgba(55,208,160,.22);font-weight:700}",
    ".rc-bottom{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;direction:ltr}",
    ".rc-hint{font-size:11px;color:rgba(255,255,255,.5);background:rgba(6,12,18,.6);border-radius:10px;padding:4px 9px;line-height:1.6}",
    ".rc-abil{display:flex;gap:7px;pointer-events:auto}",
    ".rc-ab{position:relative;width:60px;height:60px;border-radius:18px;border:1px solid rgba(255,255,255,.16);background:rgba(9,16,22,.82);color:#eef3f8;font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font-size:10px;font-weight:700;overflow:hidden;cursor:pointer}",
    ".rc-ab i{font-size:20px;font-style:normal;line-height:1}",
    ".rc-ab.is-cd{opacity:.5}",
    ".rc-ab.is-on{border-color:#37d0a0;box-shadow:0 0 0 2px rgba(55,208,160,.35)}",
    ".rc-ab u{position:absolute;left:0;right:0;bottom:0;background:rgba(55,208,160,.3);text-decoration:none}",
    ".rc-mid{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;pointer-events:none}",
    ".rc-count{font-size:74px;font-weight:700;color:#8ef0c4;text-shadow:0 6px 30px rgba(0,0,0,.85),0 0 2px rgba(0,0,0,.9)}",
    ".rc-count small{display:block;font-size:15px;color:#eef3f8;text-align:center;font-weight:600;background:rgba(6,12,18,.72);border-radius:999px;padding:4px 14px;margin-top:6px}",
    ".rc-scroll{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:6px}",
    ".rc-end{pointer-events:auto;background:rgba(6,12,18,.93);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:16px;width:min(92%,340px);display:flex;flex-direction:column;gap:9px;box-shadow:0 18px 50px rgba(0,0,0,.55)}",
    ".rc-end h3{margin:0;font-size:17px;text-align:center}",
    ".rc-end .rc-row{display:flex;align-items:center;gap:8px;font-size:13px;background:rgba(255,255,255,.05);border-radius:11px;padding:7px 10px}",
    ".rc-end .rc-row i{width:9px;height:9px;border-radius:50%}",
    ".rc-end .rc-row b{margin-inline-start:auto;color:#8ef0c4;font-size:12px}",
    ".rc-btns{display:flex;gap:8px;margin-top:2px}",
    ".rc-btn{flex:1;min-height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#eef3f8;font:inherit;font-size:14px;font-weight:700;cursor:pointer}",
    ".rc-btn.is-main{background:#1c8a68;border-color:#37d0a0;color:#04120a}",
    ".rc-wait{font-size:12px;color:rgba(255,255,255,.6);text-align:center}",
    ".rc-touch{position:absolute;inset:0;display:flex;pointer-events:none}",
    ".rc-zone{flex:1;position:relative}",
    ".rc-zone.on::after{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 80%,rgba(55,208,160,.18),transparent 60%)}",
    "@media (max-width:420px){.rc-ab{width:54px;height:54px;border-radius:16px}.rc-chip{font-size:11px;padding:4px 9px}}"
  ].join("\n");

  function ensureCss() {
    if (document.getElementById("rc-css")) return;
    var s = document.createElement("style");
    s.id = "rc-css"; s.textContent = CSS;
    document.head.appendChild(s);
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function build(root, ctx) {
    ensureCss();
    root.innerHTML =
      '<div class="rc-stage">' +
        '<canvas class="rc-canvas"></canvas>' +
        '<div class="rc-touch"><div class="rc-zone rc-zl"></div><div class="rc-zone rc-zr"></div></div>' +
        '<div class="rc-hud">' +
          '<div><div class="rc-top">' +
            '<div class="rc-chip rc-lap">لفة <b>1</b>/' + LAPS + '</div>' +
            '<div class="rc-chip rc-pos">المركز <b>1</b></div>' +
            '<div class="rc-chip rc-spd"><b>0</b> كم/س</div>' +
          '</div><div class="rc-order"></div></div>' +
          '<div class="rc-bottom">' +
            '<div class="rc-hint rc-hint-touch">المس يمين الشاشة أو شمالها للدركسيون</div>' +
            '<div class="rc-abil"></div>' +
          '</div>' +
        '</div>' +
        '<div class="rc-mid"></div>' +
      '</div>';

    var inst = {
      root: root, ctx: ctx,
      stage: root.querySelector(".rc-stage"),
      canvas: root.querySelector(".rc-canvas"),
      mid: root.querySelector(".rc-mid"),
      orderEl: root.querySelector(".rc-order"),
      lapEl: root.querySelector(".rc-lap"),
      posEl: root.querySelector(".rc-pos"),
      spdEl: root.querySelector(".rc-spd"),
      abilEl: root.querySelector(".rc-abil"),
      zl: root.querySelector(".rc-zl"),
      zr: root.querySelector(".rc-zr"),
      abil: {}, steer: 0, lastSend: 0, midKey: "", orderKey: "",
      cam: { x: 0, y: 0, s: 0.5, ready: false }, raf: 0, t: 0
    };
    ["boost", "oil", "shield"].forEach(function (k) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "rc-ab"; b.dataset.k = k;
      b.innerHTML = "<i>" + ABIL[k].icon + "</i><span>" + ABIL[k].name + "</span><u></u>";
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (inst.ctx.send) inst.ctx.send({ a: "use", k: k });
      });
      inst.abilEl.appendChild(b);
      inst.abil[k] = b;
    });

    // الدركسيون: نص الشاشة الشمال / اليمين
    function steerTo(clientX) {
      var r = inst.stage.getBoundingClientRect();
      var v = clientX < r.left + r.width / 2 ? -1 : 1;
      if (v !== inst.steer) {
        inst.steer = v;
        inst.zl.classList.toggle("on", v < 0);
        inst.zr.classList.toggle("on", v > 0);
        if (inst.ctx.send) inst.ctx.send({ a: "steer", v: v });
      }
    }
    function steerOff() {
      if (inst.steer === 0) return;
      inst.steer = 0;
      inst.zl.classList.remove("on"); inst.zr.classList.remove("on");
      if (inst.ctx.send) inst.ctx.send({ a: "steer", v: 0 });
    }
    inst.stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".rc-ab") || e.target.closest(".rc-end")) return;
      inst.stage.setPointerCapture && inst.stage.setPointerCapture(e.pointerId);
      steerTo(e.clientX);
    });
    inst.stage.addEventListener("pointermove", function (e) {
      if (e.buttons === 0 && e.pointerType === "mouse") return;
      if (e.target.closest && e.target.closest(".rc-end")) return;
      if (inst.steer !== 0) steerTo(e.clientX);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (ev) {
      inst.stage.addEventListener(ev, steerOff);
    });
    window.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft" || e.key === "a") { inst.steer = -1; if (inst.ctx.send) inst.ctx.send({ a: "steer", v: -1 }); }
      else if (e.key === "ArrowRight" || e.key === "d") { inst.steer = 1; if (inst.ctx.send) inst.ctx.send({ a: "steer", v: 1 }); }
      else if (e.key === " ") { e.preventDefault(); if (inst.ctx.send) inst.ctx.send({ a: "use", k: "boost" }); }
      else if (e.key === "q" || e.key === "Q") { if (inst.ctx.send) inst.ctx.send({ a: "use", k: "oil" }); }
      else if (e.key === "e" || e.key === "E") { if (inst.ctx.send) inst.ctx.send({ a: "use", k: "shield" }); }
    });
    window.addEventListener("keyup", function (e) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "a" || e.key === "d") steerOff();
    });
    inst.mid.addEventListener("click", function (e) {
      var b = e.target && e.target.closest ? e.target.closest("[data-act]") : null;
      if (!b) return;
      // مهم: الغرفة كمان بتسمع أي [data-act] جوه الشاشة (عشان أزرار اللوبي).
      // من غير stopPropagation، دوسة «يلا نبدأ» كانت بتوصل للغرفة تعيد تشغيل
      // اللعبة من الأول بدل ما تبدأ الجولة.
      e.preventDefault();
      e.stopPropagation();
      var act = b.getAttribute("data-act");
      if (act === "again") { if (inst.ctx.restart) inst.ctx.restart(); }
      else if (inst.ctx.pickGame) inst.ctx.pickGame();
    });
    root.__rc = inst;
    return inst;
  }

  /* ---- رسم العالم --------------------------------------------------------- */
  var grassPat = null;
  function makeGrass() {
    var c = document.createElement("canvas");
    c.width = c.height = 96;
    var x = c.getContext("2d");
    x.fillStyle = "#0a1710"; x.fillRect(0, 0, 96, 96);
    for (var i = 0; i < 90; i++) {
      x.fillStyle = "rgba(255,255,255," + (0.012 + Math.random() * 0.03) + ")";
      x.fillRect(Math.random() * 96, Math.random() * 96, 2, 2);
    }
    x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 1;
    for (var j = 0; j < 4; j++) {
      x.beginPath(); x.moveTo(0, j * 24 + 12); x.lineTo(96, j * 24 + 12); x.stroke();
    }
    return document.createElement("canvas").getContext("2d").createPattern(c, "repeat");
  }

  function trackPath() {
    var p = new Path2D();
    p.moveTo(TRACK.pts[0].x, TRACK.pts[0].y);
    for (var i = 1; i < N; i++) p.lineTo(TRACK.pts[i].x, TRACK.pts[i].y);
    p.closePath();
    return p;
  }

  function drawCar(g2, c, me) {
    g2.save();
    g2.translate(c.x, c.y);
    g2.rotate(c.a);
    // ظل
    g2.fillStyle = "rgba(0,0,0,.35)";
    g2.beginPath(); g2.ellipse(2, 4, 26, 15, 0, 0, 7); g2.fill();
    // عجل
    g2.fillStyle = "#12161c";
    [[-12, -13], [-12, 13], [13, -13], [13, 13]].forEach(function (w) {
      g2.fillRect(w[0] - 5, w[1] - 3, 10, 6);
    });
    // نيترو
    if (c.boost) {
      var fl = 26 + Math.random() * 26;
      var grd = g2.createLinearGradient(-20, 0, -20 - fl, 0);
      grd.addColorStop(0, "rgba(255,220,120,.95)");
      grd.addColorStop(1, "rgba(255,90,40,0)");
      g2.fillStyle = grd;
      g2.beginPath(); g2.moveTo(-20, -6); g2.lineTo(-20 - fl, 0); g2.lineTo(-20, 6); g2.closePath(); g2.fill();
    }
    // الهيكل
    g2.fillStyle = c.color;
    g2.beginPath();
    if (g2.roundRect) g2.roundRect(-23, -13, 46, 26, 8); else g2.rect(-23, -13, 46, 26);
    g2.fill();
    // كابينة
    g2.fillStyle = "rgba(10,16,22,.72)";
    g2.beginPath();
    if (g2.roundRect) g2.roundRect(-6, -10, 16, 20, 5); else g2.rect(-6, -10, 16, 20);
    g2.fill();
    // لمعة
    g2.fillStyle = "rgba(255,255,255,.22)";
    g2.fillRect(15, -10, 3, 20);
    // كشاف
    g2.fillStyle = "rgba(255,240,180,.9)";
    g2.fillRect(21, -9, 3, 5); g2.fillRect(21, 4, 3, 5);
    // درع
    if (c.shield) {
      g2.strokeStyle = "rgba(107,166,255,.85)"; g2.lineWidth = 3;
      g2.beginPath(); g2.arc(0, 0, 30, 0, 7); g2.stroke();
    }
    // لخبطة
    if (c.spin) {
      g2.fillStyle = "rgba(255,220,120,.95)";
      for (var i = 0; i < 3; i++) {
        var an = (Date.now() / 160 + i * 2.1) % 6.28;
        g2.beginPath();
        g2.arc(Math.cos(an) * 22, Math.sin(an) * 22 - 18, 3.4, 0, 7);
        g2.fill();
      }
    }
    g2.restore();

    // الاسم فوق العربية
    g2.save();
    g2.translate(c.x, c.y - 34);
    g2.font = "700 13px GT America, sans-serif";
    g2.textAlign = "center";
    g2.fillStyle = me ? "#8ef0c4" : "rgba(255,255,255,.8)";
    g2.fillText(c.name || "", 0, 0);
    g2.restore();
  }

  function smooth(inst, st, dt) {
    // بننعّم حركة العربيات بين الحالات اللي بتيجي من المضيف (١١ مرة في
    // الثانية) عشان الشاشة عند الضيف تبان ٦٠ فريم مش متقطعة.
    inst.view = inst.view || {};
    var k = Math.min(1, dt * 14);
    st.cars.forEach(function (c) {
      var t = inst.tgt[c.id], v = inst.view[c.id];
      if (!t) return;
      if (!v) { inst.view[c.id] = { x: t.x, y: t.y, a: t.a }; return; }
      v.x += (t.x - v.x) * k;
      v.y += (t.y - v.y) * k;
      var d = t.a - v.a;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      v.a += d * k;
    });
  }

  function draw(inst, st, pd) {
    var cv = inst.canvas, stage = inst.stage;
    if (!stage || !stage.isConnected) return;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var dt = inst.lastDraw ? Math.min(0.1, (now - inst.lastDraw) / 1000) : 0.016;
    inst.lastDraw = now;
    smooth(inst, st, dt);
    var w = stage.clientWidth || 360, h = stage.clientHeight || 420;
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    var g2 = cv.getContext("2d");
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    g2.clearRect(0, 0, w, h);
    if (!grassPat) grassPat = makeGrass();

    var cars = st.cars.map(function (c) {
      var v = (inst.view && inst.view[c.id]) || c;
      return {
        id: c.id, name: c.name, color: c.color, idx: c.idx, x: v.x, y: v.y, a: v.a,
        v: c.v, lap: c.lap, place: c.place, boost: c.boost, shield: c.shield,
        spin: c.spin, off: c.off, fin: c.fin
      };
    });
    var meIdx = pd && typeof pd.me === "number" ? pd.me : 0;
    var me = cars[meIdx] || cars[0];
    var cam = inst.cam;

    // الكاميرا: قبل الانطلاق بتشوف التراك كله، وبعدين تتبع عربيتك
    var fit = Math.min(w / 2700, h / 1700) * 0.92;
    var follow = clamp(Math.min(w, h) / 900, 0.3, 0.9);
    var target = st.phase === "countdown" ? { x: 0, y: 0, s: fit } : { x: me.x, y: me.y, s: follow };
    if (!cam.ready) { cam.x = target.x; cam.y = target.y; cam.s = target.s; cam.ready = true; }
    var k = st.phase === "countdown" ? 0.06 : 0.12;
    cam.x += (target.x - cam.x) * k;
    cam.y += (target.y - cam.y) * k;
    cam.s += (target.s - cam.s) * 0.06;

    g2.save();
    g2.translate(w / 2, h / 2 + (st.phase === "countdown" ? 0 : h * 0.08));
    g2.scale(cam.s, cam.s);
    g2.translate(-cam.x, -cam.y);

    // نجيلة
    var halfW = w / (2 * cam.s), halfH = h / (2 * cam.s);
    g2.fillStyle = grassPat;
    g2.fillRect(cam.x - halfW * 1.3, cam.y - halfH * 1.3, halfW * 2.6, halfH * 2.6);

    // ديكور النجيلة
    DECOR.forEach(function (d) {
      if (Math.abs(d.x - cam.x) > halfW * 1.3 || Math.abs(d.y - cam.y) > halfH * 1.3) return;
      g2.fillStyle = d.t > 0.5 ? "rgba(20,52,34,.95)" : "rgba(58,70,82,.92)";
      g2.beginPath(); g2.arc(d.x, d.y, d.r, 0, 7); g2.fill();
      g2.fillStyle = d.t > 0.5 ? "rgba(46,104,66,.75)" : "rgba(96,110,124,.6)";
      g2.beginPath(); g2.arc(d.x - d.r * 0.25, d.y - d.r * 0.3, d.r * 0.55, 0, 7); g2.fill();
    });

    // الطريق
    var path = trackPath();
    g2.lineJoin = "round"; g2.lineCap = "round";
    g2.strokeStyle = "rgba(0,0,0,.45)"; g2.lineWidth = W + 26; g2.stroke(path);
    g2.strokeStyle = "#d8443c"; g2.lineWidth = W; g2.stroke(path);
    g2.setLineDash([34, 34]);
    g2.strokeStyle = "#f2f4f7"; g2.lineWidth = W; g2.stroke(path);
    g2.setLineDash([]);
    g2.strokeStyle = "#262c34"; g2.lineWidth = W - 20; g2.stroke(path);
    g2.strokeStyle = "rgba(255,255,255,.06)"; g2.lineWidth = W - 44; g2.stroke(path);
    g2.setLineDash([26, 30]);
    g2.strokeStyle = "rgba(255,255,255,.18)"; g2.lineWidth = 5; g2.stroke(path);
    g2.setLineDash([]);

    // خط البداية (كاروهات)
    var p0 = TRACK.pts[0], a0 = angleAt(0);
    g2.save();
    g2.translate(p0.x, p0.y); g2.rotate(a0);
    var sq = W / 10;
    for (var i = 0; i < 10; i++) {
      for (var j = 0; j < 2; j++) {
        g2.fillStyle = (i + j) % 2 ? "#f2f4f7" : "#1a1f26";
        g2.fillRect(-sq + j * sq, -W / 2 + i * sq, sq, sq);
      }
    }
    g2.restore();

    // الزيت
    st.oil.forEach(function (o) {
      var grd = g2.createRadialGradient(o.x, o.y, 2, o.x, o.y, o.r);
      grd.addColorStop(0, "rgba(20,20,26,.95)");
      grd.addColorStop(1, "rgba(20,20,26,0)");
      g2.fillStyle = grd;
      g2.beginPath(); g2.arc(o.x, o.y, o.r, 0, 7); g2.fill();
      g2.strokeStyle = "rgba(120,200,255,.35)"; g2.lineWidth = 2;
      g2.beginPath(); g2.arc(o.x, o.y, o.r * 0.55, 0, 7); g2.stroke();
    });

    // العربيات (اللي أنا فيها آخر حاجة عشان تبان فوق)
    cars.forEach(function (c) { if (c.idx !== meIdx) drawCar(g2, c, false); });
    if (me) drawCar(g2, me, true);

    g2.restore();

    // ميني ماب
    var mw = 74, mh = 52, mx = 12, my = 12;
    var sc = Math.min(mw / 2600, mh / 1650) * 0.95;
    g2.save();
    g2.fillStyle = "rgba(6,12,18,.62)";
    g2.beginPath();
    if (g2.roundRect) g2.roundRect(mx, my, mw, mh, 10); else g2.rect(mx, my, mw, mh);
    g2.fill();
    g2.translate(mx + mw / 2, my + mh / 2);
    g2.scale(sc, sc);
    g2.strokeStyle = "rgba(255,255,255,.28)"; g2.lineWidth = 26; g2.lineJoin = "round";
    g2.stroke(trackPath());
    cars.forEach(function (c) {
      g2.fillStyle = c.idx === meIdx ? "#8ef0c4" : c.color;
      g2.beginPath(); g2.arc(c.x, c.y, c.idx === meIdx ? 58 : 44, 0, 7); g2.fill();
    });
    g2.restore();
  }

  /* ---- تحديث الشاشة ------------------------------------------------------- */
  function render(root, st, pd, ctx) {
    var inst = root.__rc;
    if (!inst || !inst.stage || !inst.stage.isConnected) inst = build(root, ctx || {});
    inst.ctx = ctx || inst.ctx || {};
    if (!st || !st.cars || !st.cars.length) return;

    var cars = st.cars.map(function (c) {
      var v = (inst.view && inst.view[c.id]) || c;
      return {
        id: c.id, name: c.name, color: c.color, idx: c.idx, x: v.x, y: v.y, a: v.a,
        v: c.v, lap: c.lap, place: c.place, boost: c.boost, shield: c.shield,
        spin: c.spin, off: c.off, fin: c.fin
      };
    });
    var meIdx = pd && typeof pd.me === "number" ? pd.me : 0;
    var me = cars[meIdx] || cars[0];

    inst.lapEl.innerHTML = "لفة <b>" + Math.min(st.laps, me.lap + 1) + "</b>/" + st.laps;
    inst.posEl.innerHTML = "المركز <b>" + (me.place || 1) + "</b>/" + st.cars.length;
    inst.spdEl.innerHTML = "<b>" + Math.round(me.v / 6.2) + "</b> كم/س";

    var ok = st.order.join(",") + "|" + st.cars.map(function (c) { return c.lap + (c.fin ? "f" : ""); }).join(",");
    if (ok !== inst.orderKey) {
      inst.orderKey = ok;
      inst.orderEl.innerHTML = st.order.map(function (id, i) {
        var c = null;
        st.cars.forEach(function (x) { if (x.id === id) c = x; });
        if (!c) return "";
        return '<div class="rc-ord' + (c.idx === meIdx ? " is-me" : "") + '">' +
          '<i style="background:' + c.color + '"></i>' + (i + 1) + ". " + esc(c.name) +
          '<span style="margin-inline-start:auto">' + (c.fin ? "خلص" : "لفة " + Math.min(st.laps, c.lap + 1)) + "</span></div>";
      }).join("");
    }

    var cd = (pd && pd.cd) || {};
    ["boost", "oil", "shield"].forEach(function (k) {
      var b = inst.abil[k]; if (!b) return;
      var left = cd[k] || 0;
      b.classList.toggle("is-cd", left > 0);
      b.classList.toggle("is-on", left <= 0);
      var u = b.querySelector("u");
      var pct = left > 0 ? Math.round((left / ABIL[k].cd) * 100) : 0;
      u.style.height = pct + "%";
      var sp = b.querySelector("span");
      sp.textContent = left > 0 ? Math.ceil(left) + "ث" : ABIL[k].name;
    });

    // شاشة النص في النص
    var key = st.phase + ":" + (st.phase === "countdown" ? Math.ceil(st.cd) : "") + ":" + (st.winner || "");
    if (key !== inst.midKey) {
      inst.midKey = key;
      if (st.phase === "countdown") {
        var n = Math.ceil(st.cd);
        inst.mid.innerHTML = '<div class="rc-count">' + (n > 0 ? n : "يلا") +
          '<small>' + (n > 0 ? "استعد…" : "") + '</small></div>';
      } else if (st.phase === "done") {
        var rows = st.order.map(function (id) {
          var c = null; st.cars.forEach(function (x) { if (x.id === id) c = x; });
          if (!c) return "";
          return '<div class="rc-row"><i style="background:' + c.color + '"></i>' + esc(c.name) +
            '<b>' + (c.fin ? "خلص السباق" : "لفة " + Math.min(st.laps, c.lap + 1)) + "</b></div>";
        }).join("");
        var win = null; st.cars.forEach(function (x) { if (x.id === st.winner) win = x; });
        var host = inst.ctx.isHost !== false;
        inst.mid.innerHTML = '<div class="rc-end"><h3>' + (win ? esc(win.name) + " كسب! 🏁" : "السباق خلص") + "</h3><div class=\"rc-scroll\">" +
          rows + "</div>" +
          (host
            ? '<div class="rc-btns"><button type="button" class="rc-btn is-main" data-act="again">العب تاني</button>' +
              '<button type="button" class="rc-btn" data-act="pick">اختار لعبة</button></div>'
            : '<div class="rc-wait">استنى المضيف: يلعب تاني أو يختار لعبة تانية</div>') +
          "</div>";
        inst.mid.style.display = inst.mid.children.length ? "flex" : "none";
      } else {
        inst.mid.innerHTML = "";
      }
    }
    inst.st = st; inst.pd = pd;
    inst.tgt = {};
    st.cars.forEach(function (c) { inst.tgt[c.id] = { x: c.x, y: c.y, a: c.a }; });
    if (!inst.raf) {
      inst.raf = requestAnimationFrame(function loop() {
        if (!inst.stage || !inst.stage.isConnected) { inst.raf = 0; return; }
        draw(inst, inst.st, inst.pd);
        inst.raf = requestAnimationFrame(loop);
      });
    }
    draw(inst, st, pd);
  }

  /* ---- تشغيل مستقل (صفحة التجربة) -----------------------------------------
     بنلعب أنا + بوتات على نفس الجهاز، بنفس الكود اللي هيشتغل في الغرفة. */
  function solo(root, opts) {
    opts = opts || {};
    var myName = opts.name || "انت";
    var bots = typeof opts.bots === "number" ? opts.bots : 3;
    var ids = ["me"], names = {};
    names["me"] = myName;
    for (var i = 0; i < bots; i++) {
      ids.push("b" + (i + 1));
      names["b" + (i + 1)] = ["سارة", "كريم", "أحمد", "منة", "زياد"][i % 5];
    }
    var g = init(ids, { names: names });
    g.cars.forEach(function (c) { c.bot = c.id !== "me"; });

    var ctx = {
      meId: "me", isHost: true,
      name: function (id) { return names[id] || ""; },
      send: function (msg) { action(g, "me", msg); },
      restart: function () { start(); },
      pickGame: function () { if (opts.onExit) opts.onExit(); }
    };

    var alive = true, last = 0, raf = 0;
    function frame(ts) {
      if (!alive) return;
      if (!last) last = ts;
      var dt = Math.min(60, ts - last);
      last = ts;
      tick(g, dt);
      render(root, pub(g), priv(g, "me"), ctx);
      raf = requestAnimationFrame(frame);
    }
    function start() {
      g = init(ids, { names: names });
      g.cars.forEach(function (c) { c.bot = c.id !== "me"; });
      if (root.__rc) root.__rc.midKey = ""; root.__rc = null;
      render(root, pub(g), priv(g, "me"), ctx);
      last = 0;
    }
    start();
    raf = requestAnimationFrame(frame);
    return {
      stop: function () { alive = false; cancelAnimationFrame(raf); },
      state: function () { return g; }
    };
  }

  window.LamhRace = {
    type: "race", name: "سباق العربيات", icon: "🏎", line: "٢ لـ٦ لاعبين — أول واحد يخلص ٣ لفات يكسب",
    minPlayers: 2, maxPlayers: 6, wantsTicks: true,
    init: init, action: action, tick: tick, pub: pub, priv: priv, render: render, solo: solo, drop: drop,
    _track: TRACK, _nearest: nearest
  };
})();
