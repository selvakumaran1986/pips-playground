/* Cheery Whale season greetings, v1 (25 Dec 2026).
   The same file goes in every Cheery Whale app. Do not edit one copy on its own.
   It loads nothing from other sites and collects nothing.

   Script tag settings:
     data-into="#home"   draw behind the contents of this element (default: behind the whole page)
     data-after="#bg"    put the drawing straight after this element inside it
     data-tone="dark"    the background is dark, so snow is white (default: light)
     data-lamps="off"    no row of lamps at Deepavali, where the scene would cover them
     data-wait=".ov"     hold the greeting while anything matches this
   See any season on any day: add ?season=christmas, newyear, cny, raya or deepavali to the address. */
(function () {
  'use strict';
  // First and last day, by the date on the visitor's device. A date without a year repeats every year.
  // Add the moving festivals each year once Singapore's MOM and Malaysia's Cabinet Division publish them.
  var DATES = [
    ['christmas', '12-18', '12-26'],
    ['newyear', '12-31', '01-03'],
    ['cny', '2027-02-05', '2027-02-14'],       // 6 and 7 Feb 2027
    ['raya', '2027-03-10', '2027-03-17'],      // 10 Mar 2027. Starts on the day, never during the fasting month.
    ['deepavali', '2027-10-26', '2027-10-30']  // 28 Oct 2027
  ];
  var INK = '#3b2a26';
  var KETUPAT = '<path d="M30 2v10" stroke="#8a6a1e" stroke-width="2.5"/><path d="M30 11 50 31 30 51 10 31Z" fill="#8fb34a" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M23 18 43 38M17 24 37 44M37 18 17 38M43 24 23 44" stroke="#dfe8a8" stroke-width="3.2"/><path d="M28 51q-7 9-13 11M31 51q1 9 0 14M33 50q7 8 13 9" fill="none" stroke="#5f8a34" stroke-width="3" stroke-linecap="round"/>';
  var LAMP = '<path d="M8 38q22 8 44 0-3 17-22 17T8 38Z" fill="#b5532c" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="M8 38q22-9 44 0-22 8-44 0Z" fill="#e0a040" stroke="' + INK + '" stroke-width="2.5"/><path d="M30 38v-6" stroke="' + INK + '" stroke-width="3"/><path d="M30 8q11 13 6 20-6 7-12 0-5-7 6-20Z" fill="#f6b93b" stroke="' + INK + '" stroke-width="2"/><path d="M30 19q5 6 2 9-2 3-4 0-3-3 2-9Z" fill="#fff3c4"/>';
  var LOOK = {
    christmas: { say: 'Merry Christmas', bg: '#b8362f', fg: '#fff8ea', art: '<path d="M26 50h8v11h-8z" fill="#7a4a2c" stroke="' + INK + '" stroke-width="2.5"/><path d="M30 8 42 25H36L47 38H40L52 52H8L20 38H13L24 25H18Z" fill="#4d8a5b" stroke="' + INK + '" stroke-width="2.5" stroke-linejoin="round"/><path d="m30 1 2.300 5 5.700.600-4.200 3.700 1.200 5.500-5-2.900-5 2.900 1.200-5.500L22 6.600 27.700 6Z" fill="#f2c14b" stroke="' + INK + '" stroke-width="1.500"/><circle cx="25" cy="34" r="2.800" fill="#f2c14b"/><circle cx="36" cy="43" r="2.800" fill="#e8695a"/><circle cx="22" cy="46" r="2.800" fill="#e8695a"/>' },
    newyear: { say: 'Happy New Year', bg: '#22335c', fg: '#fff8ea', art: '<path d="m8 58 13-33 21 20Z" fill="#e8695a" stroke="' + INK + '" stroke-width="2.500" stroke-linejoin="round"/><path d="m16 39 15 14M12 49l8 5" stroke="#f2c14b" stroke-width="4"/><path d="M31 25q-3-9 3-17M39 31q4-10 14-10M42 42q7-3 12 2" fill="none" stroke="#f2c14b" stroke-width="3" stroke-linecap="round"/><path d="m44 7 5 3-3 5-5-3zM22 9l5-1 1 5-5 1zM52 31l4 3-3 4-4-3z" fill="#7fc0b4"/>' },
    cny: { say: 'Happy Chinese New Year', bg: '#b3261e', fg: '#ffe9b0', art: '<path d="M23 5h28v41H23z" fill="#d8362b" stroke="' + INK + '" stroke-width="2.500" stroke-linejoin="round" transform="rotate(7 37 25)"/><path d="m25 7 11 11L52 10" fill="none" stroke="#f2c14b" stroke-width="2.500"/><circle cx="37" cy="26" r="5" fill="#f2c14b"/><circle cx="18" cy="45" r="13" fill="#f0932b" stroke="' + INK + '" stroke-width="2.500"/><circle cx="41" cy="48" r="12" fill="#f5a13a" stroke="' + INK + '" stroke-width="2.500"/><path d="M18 32q5-7 12-4-4 6-12 4M41 36q4-6 11-3-4 5-11 3" fill="#5f8a34" stroke="' + INK + '" stroke-width="1.800"/>' },
    raya: { say: 'Selamat Hari Raya', bg: '#1f5a44', fg: '#fdf6df', art: KETUPAT },
    deepavali: { say: 'Happy Deepavali', bg: '#5a2350', fg: '#ffe9b0', art: LAMP }
  };

  var tag = document.currentScript, set = (tag && tag.dataset) || {};
  function keep(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function today(d) {
    var md = two(d.getMonth() + 1) + '-' + two(d.getDate()), ymd = d.getFullYear() + '-' + md;
    for (var i = 0; i < DATES.length; i++) {
      var a = DATES[i][1], b = DATES[i][2], t = a.length > 5 ? ymd : md;
      if (a <= b ? t >= a && t <= b : t >= a || t <= b) return DATES[i][0];
    }
    return '';
  }
  var now = new Date(), asked = (/[?&]season=([a-z]+)/.exec(location.search) || [])[1];
  var forced = Object.prototype.hasOwnProperty.call(LOOK, asked || ''), name = forced ? asked : today(now);
  if (!name) return;
  var year = now.getFullYear() + (name === 'newyear' && now.getMonth() === 11 ? 1 : 0);
  var OFF = 'cw-season-off', SEEN = 'cw-season-seen', id = name + year;
  if (!forced && keep(OFF) === id) return;

  function start() {
    var look = LOOK[name], calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var box = set.into ? document.querySelector(set.into) : document.body;
    if (!box) return;
    var whole = box === document.body, dark = set.tone === 'dark';
    var cv = document.createElement('canvas'), g = cv.getContext('2d');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:' + (whole ? 'fixed' : 'absolute') + ';left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:' + (whole ? -1 : 0);
    var after = set.after && box.querySelector(set.after);
    box.insertBefore(cv, after ? after.nextSibling : box.firstChild);

    var W = 0, H = 0, bits = [], bursts = [], timer = 0, last = 0, rnd = Math.random;
    var pic = null;
    if (name === 'raya' || (name === 'deepavali' && set.lamps !== 'off')) {
      pic = new Image();
      pic.onload = function () { if (calm) draw(0); };
      pic.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="180" height="198" viewBox="0 0 60 66">' + look.art + '</svg>');
    }
    var COL = {
      christmas: dark ? ['#ffffff', '#e4eefa'] : ['#9fbdd8', '#b9d0e4'],
      newyear: ['#e8695a', '#f2c14b', '#5fa89b', '#5b7fc0'],
      cny: ['#e2574c', '#f08f86', '#f2c14b'],
      raya: dark ? ['#ffe9a8'] : ['#d3a72f'],
      deepavali: dark ? ['#ffd36b', '#ff9f5a'] : ['#e59a1f', '#d9672f']
    }[name];
    function make(top) {
      var up = name === 'deepavali';
      return { x: rnd() * W, y: top ? (up ? H + 8 : -12) : rnd() * H * (name === 'raya' ? .7 : 1), r: 1.6 + rnd() * 3.2, v: (up ? -1 : 1) * (14 + rnd() * 24), p: rnd() * 6.3, s: rnd() < .5 ? -1 : 1, c: COL[Math.floor(rnd() * COL.length)] };
    }
    function size() {
      var r = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      if (w === W && h === H) return;
      W = w; H = h; cv.width = Math.round(w * r); cv.height = Math.round(h * r); g.setTransform(r, 0, 0, r, 0, 0);
      bits = [];
      var n = W && H ? Math.max(12, Math.min(name === 'raya' ? 22 : 48, Math.round(W * H / 11000))) : 0;
      while (bits.length < n) bits.push(make(false));
    }
    function flake(b) {
      if (b.r < 3.4) { g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill(); return; }
      g.lineWidth = 1.5; g.lineCap = 'round'; g.beginPath();
      for (var i = 0; i < 6; i++) { g.rotate(Math.PI / 3); var L = b.r * 1.9; g.moveTo(0, 0); g.lineTo(L, 0); g.moveTo(L * .6, 0); g.lineTo(L * .85, L * .25); g.moveTo(L * .6, 0); g.lineTo(L * .85, -L * .25); }
      g.stroke();
    }
    function draw(dt) {
      size(); g.clearRect(0, 0, W, H);
      if (!W || !H) return;
      var i, b, t = calm ? 1 : performance.now() / 1000;
      for (i = 0; i < bits.length; i++) {
        b = bits[i];
        if (name !== 'raya') { b.y += b.v * dt; b.p += dt * (.6 + b.r * .12); }
        if (b.y > H + 14 || b.y < -14) b = bits[i] = make(true);
        g.save(); g.translate(b.x + Math.sin(b.p) * 9, b.y); g.fillStyle = g.strokeStyle = b.c;
        if (name === 'christmas') { g.globalAlpha = .9; g.rotate(b.p * .4 * b.s); flake(b); }
        else if (name === 'newyear') { g.rotate(b.p * b.s); g.scale(1, .35 + .65 * Math.abs(Math.sin(b.p * 1.7))); g.fillRect(-b.r * 1.3, -b.r * .8, b.r * 2.6, b.r * 1.6); }
        else if (name === 'cny') { g.rotate(b.p * b.s); g.beginPath(); g.moveTo(0, b.r * 1.5); g.quadraticCurveTo(-b.r * 2, -b.r * .4, -b.r * .5, -b.r * 1.4); g.lineTo(0, -b.r); g.lineTo(b.r * .5, -b.r * 1.4); g.quadraticCurveTo(b.r * 2, -b.r * .4, 0, b.r * 1.5); g.fill(); }
        else if (name === 'raya') { g.globalAlpha = .35 + .55 * Math.abs(Math.sin(t * .7 + b.p)); var q = b.r * 1.5; g.beginPath(); g.moveTo(0, -q); g.quadraticCurveTo(0, 0, q, 0); g.quadraticCurveTo(0, 0, 0, q); g.quadraticCurveTo(0, 0, -q, 0); g.quadraticCurveTo(0, 0, 0, -q); g.fill(); }
        else { g.globalAlpha = Math.max(0, Math.min(.9, b.y / H * 1.3)); g.beginPath(); g.arc(0, 0, b.r * .7, 0, 7); g.fill(); }
        g.restore();
      }
      if (name === 'newyear') {
        if (!calm && rnd() < dt * .45 && bursts.length < 2) bursts.push({ x: W * (.12 + rnd() * .76), y: H * (.1 + rnd() * .3), a: 0, c: COL[Math.floor(rnd() * COL.length)] });
        bursts = bursts.filter(function (o) { return (o.a += dt * .8) < 1; });
        bursts.forEach(function (o) {
          var R = 14 + 40 * Math.sqrt(o.a); g.strokeStyle = o.c; g.globalAlpha = 1 - o.a; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath();
          for (var k = 0; k < 12; k++) { var z = k * Math.PI / 6; g.moveTo(o.x + Math.cos(z) * R * .65, o.y + Math.sin(z) * R * .65); g.lineTo(o.x + Math.cos(z) * R, o.y + Math.sin(z) * R); }
          g.stroke(); g.globalAlpha = 1;
        });
      }
      if (pic && pic.complete && pic.naturalWidth) {
        var s = Math.max(40, Math.min(66, W * .11));
        if (name === 'raya') [[.07, .16], [.2, .07], [.8, .07], [.93, .16]].forEach(function (k, j) {
          var L = H * k[1]; g.save(); g.translate(W * k[0], 0); g.rotate(Math.sin(t * .8 + j) * .05);
          g.strokeStyle = '#a8842c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, L + 3); g.stroke(); g.drawImage(pic, -s / 2, L, s, s * 1.1); g.restore();
        });
        else for (var n = Math.max(3, Math.min(9, Math.floor(W / 130))), m = 0; m < n; m++) {
          var lx = W * (m + .5) / n, glow = s * (.75 + .06 * Math.sin(t * 5 + m * 2)), gr = g.createRadialGradient(lx, H - s * .75, 2, lx, H - s * .75, glow);
          gr.addColorStop(0, 'rgba(255,190,80,.5)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); g.fillStyle = gr; g.fillRect(lx - s, H - s * 2, s * 2, s * 2); g.drawImage(pic, lx - s / 2, H - s * 1.02, s, s * 1.1);
        }
      }
    }
    // About 30 pictures a second, and none while the page or this part of it is out of sight.
    function tick(t) {
      timer = requestAnimationFrame(tick);
      if (t - last < 32) return;
      var dt = Math.min(.1, (t - last) / 1000); last = t; draw(dt);
    }
    function run() { cancelAnimationFrame(timer); if (calm) draw(0); else if (!document.hidden) timer = requestAnimationFrame(tick); }
    document.addEventListener('visibilitychange', run);
    if (calm) addEventListener('resize', run);
    run();

    function stop() { cancelAnimationFrame(timer); document.removeEventListener('visibilitychange', run); removeEventListener('resize', run); cv.remove(); }

    // The greeting: once a day in each app, gone by itself after a few seconds.
    var day = now.toDateString();
    if (!forced && keep(SEEN) === day) return;
    (function greet() {
      if (document.hidden || (set.wait && document.querySelector(set.wait))) return setTimeout(greet, 700);
      keep(SEEN, day);
      var card = document.createElement('div');
      card.setAttribute('role', 'status');
      card.style.cssText = 'position:fixed;z-index:75;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-140%);box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);display:flex;align-items:center;gap:12px;padding:10px 8px 10px 14px;border:2.5px solid ' + INK + ';border-radius:12px 16px 11px 17px;background:' + look.bg + ';color:' + look.fg + ';font-family:inherit;line-height:1.2;text-align:left;box-shadow:0 4px 0 rgba(40,25,20,.35);' + (calm ? '' : 'transition:transform .45s cubic-bezier(.2,1.2,.4,1)');
      card.innerHTML = '<svg width="50" height="55" viewBox="0 0 60 66" aria-hidden="true" style="flex:none">' + look.art + '</svg><div><div data-k="say" style="font-size:19px;font-weight:700"></div><div style="font-size:14px;font-weight:500;margin-top:2px">from Cheery Whale</div><button type="button" data-k="off">Hide decorations</button></div><button type="button" data-k="x" aria-label="Close greeting"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" stroke="currentColor" stroke-width="2.500" stroke-linecap="round"/></svg></button>';
      card.querySelector('[data-k=say]').textContent = look.say;
      [].forEach.call(card.querySelectorAll('button'), function (b) {
        var x = b.dataset.k === 'x';
        b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;color:inherit;font:inherit;touch-action:manipulation;' + (x ? 'align-self:flex-start;flex:none;width:44px;height:44px;margin:-6px 0;display:grid;place-items:center' : 'font-size:14px;text-decoration:underline;text-underline-offset:3px;padding:10px 12px 8px 0');
        b.onfocus = function () { if (b.matches(':focus-visible')) b.style.outline = '2px solid currentColor'; };
        b.onblur = function () { b.style.outline = ''; };
        b.onclick = function () { if (!x) { if (!forced) keep(OFF, id); stop(); } shut(); };
      });
      document.body.appendChild(card);
      var gone = setTimeout(shut, 8000);
      function shut() { clearTimeout(gone); card.style.transform = 'translate(-50%,-140%)'; setTimeout(function () { card.remove(); }, calm ? 0 : 500); }
      requestAnimationFrame(function () { requestAnimationFrame(function () { card.style.transform = 'translate(-50%,0)'; }); });
    })();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
