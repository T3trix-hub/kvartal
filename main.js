(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var qa = function (s) { return Array.prototype.slice.call(d.querySelectorAll(s)); };
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tb = d.getElementById('theme');
  function setTheme(t, save) {
    root.dataset.theme = t;
    if (tb) { tb.setAttribute('aria-pressed', String(t === 'dark')); tb.setAttribute('aria-label', t === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'); }
    if (save) { try { localStorage.setItem('theme', t); } catch (e) {} }
  }
  setTheme(root.dataset.theme || 'light', false);
  if (tb) tb.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });
  var bg = d.getElementById('burger'), nav = d.getElementById('nav');
  if (bg && nav) bg.addEventListener('click', function () {
    var o = nav.classList.toggle('open');
    bg.setAttribute('aria-expanded', String(o)); bg.setAttribute('aria-label', o ? 'Закрыть меню' : 'Открыть меню');
  });
  // Фильтр меню
  var chips = qa('.chip'), groups = qa('.mg');
  chips.forEach(function (c) { c.addEventListener('click', function () {
    chips.forEach(function (x) { x.setAttribute('aria-pressed', String(x === c)); });
    groups.forEach(function (g) { g.hidden = !(c.dataset.f === 'all' || g.dataset.cat === c.dataset.f); });
  }); });
  // Время работы: Пн–Пт 08:30–21:00, Сб–Вс 10:00–20:00 (Минск)
  var pill = d.getElementById('pill');
  if (pill) {
    var OPEN = { wd: [510, 1260], we: [600, 1200] };
    var hhmm = function (m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); };
    var now = function () {
      try {
        var o = { h: 0, m: 0, w: 'Mon' };
        new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Minsk', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })
          .formatToParts(new Date()).forEach(function (x) { if (x.type === 'hour') o.h = +x.value; if (x.type === 'minute') o.m = +x.value; if (x.type === 'weekday') o.w = x.value; });
        return { dow: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.w), min: o.h * 60 + o.m };
      } catch (e) { var n = new Date(); return { dow: n.getDay(), min: n.getHours() * 60 + n.getMinutes() }; }
    };
    var sched = function (dow) { return (dow === 0 || dow === 6) ? OPEN.we : OPEN.wd; };
    var upd2 = function () {
      var n = now(), s = sched(n.dow);
      if (n.min >= s[0] && n.min < s[1]) { pill.textContent = 'Сейчас открыто · до ' + hhmm(s[1]); return; }
      var next = n.min < s[0] ? s[0] : sched((n.dow + 1) % 7)[0];
      pill.textContent = 'Сейчас закрыто · откроемся ' + (n.min < s[0] ? 'сегодня' : 'завтра') + ' в ' + hhmm(next);
    };
    upd2(); setInterval(upd2, 30000);
  }
  // Изюминка: латте-арт. Рисуем на пенке мышью или пальцем, есть кот и сердце.
  var cv = d.getElementById('foam');
  if (cv && cv.getContext) {
    var ctx = cv.getContext('2d'), down = false, lx = 0, ly = 0;
    var style = function (w) { ctx.strokeStyle = 'rgba(255,248,236,.96)'; ctx.fillStyle = 'rgba(255,248,236,.96)'; ctx.lineWidth = w || 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = 'rgba(255,248,236,.85)'; ctx.shadowBlur = 5; };
    var pos = function (e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', function (e) { down = true; var p = pos(e); lx = p[0]; ly = p[1]; style(10); ctx.beginPath(); ctx.arc(lx, ly, 3, 0, 7); ctx.fill(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) { if (!down) return; var p = pos(e); style(10); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(p[0], p[1]); ctx.stroke(); lx = p[0]; ly = p[1]; });
    var up = function () { down = false; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    var clear = function () { ctx.clearRect(0, 0, cv.width, cv.height); };
    var cat = function () {
      clear(); style(9); var c = 180;
      ctx.beginPath(); ctx.ellipse(c, c + 10, 92, 80, 0, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c - 80, c - 30); ctx.lineTo(c - 78, c - 105); ctx.lineTo(c - 22, c - 62); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c + 80, c - 30); ctx.lineTo(c + 78, c - 105); ctx.lineTo(c + 22, c - 62); ctx.stroke();
      style(7); ctx.beginPath(); ctx.arc(c - 34, c, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(c + 34, c, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(c - 8, c + 26); ctx.lineTo(c + 8, c + 26); ctx.lineTo(c, c + 36); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(c, c + 36); ctx.lineTo(c, c + 46); ctx.moveTo(c, c + 46); ctx.arc(c - 11, c + 46, 11, 0, 0.8 * Math.PI); ctx.moveTo(c, c + 46); ctx.arc(c + 11, c + 46, 11, Math.PI, 0.2 * Math.PI, true); ctx.stroke();
      style(5); [[-70, 18, -135, 8], [-70, 32, -135, 36], [70, 18, 135, 8], [70, 32, 135, 36]].forEach(function (w) { ctx.beginPath(); ctx.moveTo(c + w[0], c + w[1]); ctx.lineTo(c + w[2], c + w[3]); ctx.stroke(); });
    };
    var heart = function () {
      clear(); style(11); ctx.beginPath();
      for (var t = 0; t <= 6.29; t += 0.05) { var x = 16 * Math.pow(Math.sin(t), 3), y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)); var px = 180 + x * 8.6, py = 170 + y * 8.6; if (t === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.stroke(); style(7); ctx.beginPath(); ctx.arc(180, 168, 40, 0, 7); ctx.stroke();
    };
    qa('[data-a]').forEach(function (b) { b.addEventListener('click', function () { var a = b.dataset.a; if (a === 'cat') cat(); else if (a === 'heart') heart(); else clear(); }); });
  }
  // Появление и полоска прокрутки
  var els = qa('.reveal');
  if (calm || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); }
  else {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { threshold: 0.12 });
    els.forEach(function (e) { io.observe(e); });
    var p = d.getElementById('prog'), tick = false;
    var upd = function () { var h = root.scrollHeight - root.clientHeight; if (p) p.style.transform = 'scaleX(' + (h > 0 ? root.scrollTop / h : 0) + ')'; tick = false; };
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true }); upd();
  }
})();
