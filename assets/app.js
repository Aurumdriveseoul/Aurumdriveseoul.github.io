/* year-end SALE: Cybertruck USD120 until 2026-12-31 (KST); switches back to the listed price by itself */
window.AURUM_SALE = { key: 'cybertruck', price: 120, end: Date.UTC(2026, 11, 31, 15, 0, 0) };
window.aurumSale = function (key) { var S = window.AURUM_SALE; return S && key === S.key && Date.now() < S.end ? S.price : 0; };

(function () {
  // Google Ads conversion tracking (booking request, WhatsApp, phone & other messengers)
  var AW = 'AW-18511694016', L = { book: 'EK-ZCIGXlcIdEMCRiPtE', wa: 'A1ftCISXlcIdEMCRiPtE', contact: 'YyYcCMTOkMIdEMCRiPtE' };
  var conv = function (k, extra) {
    if (typeof window.gtag !== 'function') return;
    var p = { send_to: AW + '/' + L[k] };
    if (extra) for (var x in extra) p[x] = extra[x];
    window.gtag('event', 'conversion', p);
  };
  window.aurumConv = conv;
  // keep the Google Ads click id (gclid) for 90 days so a booking can later be matched to its ad click
  try {
    var q = new URLSearchParams(location.search), g = q.get('gclid') || q.get('gbraid') || q.get('wbraid');
    if (g) localStorage.setItem('aurum_gclid', JSON.stringify({ v: g, t: Date.now() }));
  } catch (e) {}
  window.aurumGclid = function () {
    try { var o = JSON.parse(localStorage.getItem('aurum_gclid') || 'null'); if (o && Date.now() - o.t < 7776e6) return o.v; } catch (e) {}
    return '';
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href], [data-copy]'); if (!a) return;
    var h = a.getAttribute('href') || '', copy = a.getAttribute('data-copy');
    if (/wa\.me\/|whatsapp\.com/i.test(h)) conv('wa');
    else if (/^tel:|^#kakao|open\.kakao\.com|line\.me|wechat|ig\.me\/|instagram\.com\/direct/i.test(h) || copy) conv('contact');
  }, true);
})();

(function () {
  var t = document.querySelector('.nav-toggle'), nav = document.getElementById('site-nav');
  if (t && nav) t.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    t.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  var BOOKING_INBOX = 'wlsdudwn4412@gmail.com';
  document.querySelectorAll('#book-form, form.js-send').forEach(function (form) {
  var today = new Date().toISOString().slice(0, 10);
  var d = form.querySelector('[name=Date]'); if (d) d.min = today;

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    form.querySelectorAll('[required]').forEach(function (el) {
      var bad = !el.value.trim();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad && ok) { el.focus(); ok = false; }
    });
    if (!ok) return;
    var lines = ['AURUM booking request'], data = {};
    form.querySelectorAll('select, input, textarea').forEach(function (el) {
      if (!el.name) return;
      if (el.type === 'checkbox') { if (el.checked) { lines.push(el.name + ': yes'); data[el.name] = 'yes'; } return; }
      if (el.type === 'radio') { if (el.checked) { lines.push(el.name + ': ' + el.value); data[el.name] = el.value; } return; }
      if (el.value.trim()) { lines.push(el.name + ': ' + el.value.trim()); data[el.name] = el.value.trim(); }
    });
    lines.push('Page language: ' + document.documentElement.lang);
    var text = lines.join('\n');
    var ch = (e.submitter && e.submitter.value) || 'wa';
    // Send the booking to the AURUM inbox. The Google Ads booking conversion is counted
    // only after the inbox confirms it received the booking, never on a click alone.
    var bid = 'AD' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
    var CH = { wa: 'WhatsApp', sms: 'SMS', kt: 'KakaoTalk', line: 'LINE', ig: 'Instagram', wc: 'WeChat', tt: 'TikTok' };
    data['Booking ID'] = bid;
    text += '\nBooking ID: ' + bid;
    data['Chosen messenger'] = CH[ch] || ch;
    data['Page'] = location.pathname;
    data['Page language'] = document.documentElement.lang;
    var gclid = window.aurumGclid ? window.aurumGclid() : '';
    if (gclid) data['Google click ID (gclid)'] = gclid;
    data._subject = 'AURUM booking ' + bid + ' · ' + (data.Date || '') + ' ' + (data.Time || '') + ' · ' + (data.Name || '');
    data._template = 'table';
    data._captcha = 'false';
    try {
      fetch('https://formsubmit.co/ajax/' + BOOKING_INBOX, {
        method: 'POST', keepalive: true,
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data)
      }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
        if (j && String(j.success) === 'true' && window.aurumConv) window.aurumConv('book', { transaction_id: bid });
      }).catch(function () {});
    } catch (x) {}
    var T = {}; try { T = JSON.parse(form.dataset.t || '{}'); } catch (x) {}
    var msg = form.querySelector('.form-msg');
    var open = function (url) { var w = window.open(url, '_blank'); if (w) { try { w.opener = null; } catch (x) {} } else location.href = url; };
    if (ch === 'wa') { open('https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(text)); return; }
    if (ch === 'sms') { location.href = 'sms:' + form.dataset.sms + '?&body=' + encodeURIComponent(text); return; }
    // the other apps cannot be opened with a pre-filled message: copy the booking, then open the chat
    var info = ch === 'kt' ? T.kt_msg : ch === 'wc' ? T.wc_msg : ch === 'line' ? T.line_msg : T.pasted;
    var show = function (copied) {
      msg.innerHTML = '';
      var p = document.createElement('p'); p.className = 'send-msg';
      p.textContent = copied ? info : T.fail; msg.appendChild(p);
      var ta = document.createElement('textarea'); ta.readOnly = true; ta.rows = 6; ta.value = text; ta.className = 'send-text';
      msg.appendChild(ta);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = T.copy;
      b.addEventListener('click', function () {
        var ok = function () { b.textContent = T.done; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { ta.select(); });
        else { ta.select(); try { document.execCommand('copy'); ok(); } catch (x) {} }
      });
      msg.appendChild(b);
      msg.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    var copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { show(true); }, function () { show(false); });
        copied = true;
      }
    } catch (x) {}
    if (!copied) {
      var tmp = document.createElement('textarea'); tmp.value = text; tmp.style.position = 'fixed'; tmp.style.opacity = '0';
      document.body.appendChild(tmp); tmp.select();
      try { copied = document.execCommand('copy'); } catch (x) {}
      document.body.removeChild(tmp); show(copied);
    }
    if (ch === 'ig') open(form.dataset.ig);
    else if (ch === 'tt') open(form.dataset.tt);
    else if (ch === 'wc') open(form.dataset.wc);
    else if (ch === 'kt') open(form.dataset.kt);
    else if (ch === 'line') open(form.dataset.line);
  });
  });
})();

(function () {
  // keep the hero video playing: force muted autoplay, retry on first touch,
  // and fall back to a blob URL on hosts that do not support range requests (iOS needs them)
  document.querySelectorAll('video[autoplay]').forEach(function (v) {
    v.muted = true; v.defaultMuted = true; v.playsInline = true; v.setAttribute('muted', '');
    var src = v.dataset.src || v.getAttribute('src');
    var attached = !v.dataset.src;
    var tryPlay = function () {
      if (!attached) return;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
    };
    // attach the video only after the page has loaded, so it never delays the first paint;
    // skip it for visitors who turned on data saving (the poster image stays)
    var conn = navigator.connection || {};
    var attach = function () {
      if (attached || conn.saveData) return;
      attached = true; v.src = src; v.preload = 'auto'; tryPlay();
    };
    if (document.readyState === 'complete') setTimeout(attach, 50);
    else window.addEventListener('load', function () { setTimeout(attach, 50); });
    var blobbed = false;
    var fallback = function () {
      if (blobbed || !src || !window.fetch) return; blobbed = true;
      fetch(src).then(function (r) { return r.blob(); }).then(function (b) {
        var t = v.currentTime; v.src = URL.createObjectURL(b); v.load();
        v.addEventListener('loadeddata', function () { try { v.currentTime = t; } catch (e) {} tryPlay(); }, { once: true });
      }).catch(function () {});
    };
    tryPlay();
    v.addEventListener('canplay', tryPlay);
    v.addEventListener('stalled', fallback);
    v.addEventListener('error', fallback, true);
    setTimeout(function () { if (attached && (v.paused || v.readyState < 3)) { fallback(); tryPlay(); } }, 4000);
    var kick = function () { tryPlay(); };
    ['touchstart', 'click', 'scroll'].forEach(function (e) { window.addEventListener(e, kick, { once: true, passive: true }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });
  });

  // price calculator
  var f = document.getElementById('calc');
  if (f) {
    var P = JSON.parse(f.dataset.prices), T = JSON.parse(f.dataset.i18n);
    var box = document.querySelector('.calc-result'), lines = box.querySelector('.calc-lines');
    var $ = function (n) { return f.elements[n]; };
    var usd = function (n) { return 'USD' + n.toLocaleString('en-US'); };
    var night = function (t) { if (!t) return false; var h = parseInt(t.split(':')[0], 10); return h < 6; };
    var CARS = JSON.parse(f.dataset.cars || '[]'), ZONES = JSON.parse(f.dataset.zones || '{}');
    var pre0 = new URLSearchParams(location.search).get('vehicle');
    if (pre0) $('car').value = pre0;
    var calc = function () {
      var car = CARS.filter(function (c) { return c.key === $('car').value; })[0] || CARS[0];
      var round = f.querySelector('[name=trip]:checked').value === 'round';
      box.ownerDocument.querySelector('.rtime').hidden = !round;
      var pax = +$('pax').value, bags = +$('bags').value, stops = +$('stops').value;
      var veh = Math.max(Math.ceil(pax / car.seats), car.bags ? Math.ceil(bags / car.bags) : 1, 1);
      var zone = $('zone') ? $('zone').value : 'A', zr = ZONES[car.key] && ZONES[car.key][zone];
      var base = zr ? zr[0] : (window.aurumSale(car.key) || car.price);
      var quote = !base;
      var rows = [[T.vehicle + ' · ' + car.name, quote ? T.quote : base]];
      if (stops) rows.push([T.l_stops + ' × ' + stops, stops * P.STOP]);
      if (night($('time').value)) rows.push([T.l_night, P.NIGHT]);
      if (round) rows.push([T.l_rt, zr ? zr[1] - zr[0] : P.RT]);
      if (round && night($('rtime').value)) rows.push([T.l_rnight, P.NIGHT]);
      var per = rows.reduce(function (s, r) { return s + (typeof r[1] === 'number' ? r[1] : 0); }, 0);
      if (veh > 1) rows.push([T.l_veh, '× ' + veh]);
      lines.innerHTML = '';
      rows.forEach(function (r) {
        var li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('b');
        a.textContent = r[0]; b.textContent = typeof r[1] === 'number' ? usd(r[1]) : r[1];
        li.appendChild(a); li.appendChild(b); lines.appendChild(li);
      });
      var total = per * veh;
      box.querySelector('.js-total').textContent = quote ? T.quote : usd(total);
      var save = box.querySelector('.calc-save');
      save.style.display = (quote || !car.reg) ? 'none' : '';
      if (car.reg) {
        var reg = per - base + car.reg;
        box.querySelector('.js-reg').textContent = usd(reg * veh);
        box.querySelector('.js-save').textContent = usd((reg - per) * veh);
      }
      var vn = box.querySelector('.calc-veh'); vn.hidden = veh < 2; vn.textContent = T.veh_note.replace('{n}', veh).replace('{p}', car.seats).replace('{b}', car.bags || '—');
      var q = new URLSearchParams({ plan: 'std', vehicle: car.key, airport: $('airport').value, dir: $('dir').value,
        zone: zone, pax: pax, bags: bags, stops: stops, rt: round ? 1 : 0, time: $('time').value, est: quote ? 'quote' : total, veh: veh });
      box.querySelector('.js-book').href = f.dataset.book + '?' + q.toString();
    };
    f.addEventListener('input', calc); f.addEventListener('change', calc); calc();
  }

  // prefill the booking form from the calculator
  var b = document.getElementById('book-form'), q = new URLSearchParams(location.search);
  if (b && q.has('plan')) {
    var pick = function (name, idx) { var s = b.elements[name]; if (s && idx >= 0) s.selectedIndex = idx; };
    pick('Plan', q.get('plan') === 'pre' ? 1 : 0);
    pick('Airport', { icn1: 0, icn2: 1, gmp: 2 }[q.get('airport')]);
    pick('Direction', q.get('dir') === 'dep' ? 1 : 0);
    if (q.get('time')) b.elements['Time'].value = q.get('time');
    var pax = +q.get('pax'), bags = +q.get('bags');
    if (pax >= 1 && pax <= 30) b.elements['Passengers'].value = pax;
    if (bags >= 0 && bags <= 30) b.elements['Suitcases'].value = bags;
    if (q.get('date')) b.elements['Date'].value = q.get('date');
    if (q.get('addr')) b.elements['Hotel/Address'].value = q.get('addr');
    if (b.elements['Round trip']) b.elements['Round trip'].checked = q.get('rt') === '1';
    if (b.elements['Additional stop']) b.elements['Additional stop'].checked = +q.get('stops') > 0;
    if (q.get('est')) b.elements['Notes'].value = 'Calculator estimate: ' + (q.get('est') === 'quote' ? 'price on request' : 'USD' + q.get('est')) + ' | vehicles ' + q.get('veh') +
      ' | passengers ' + pax + ' | suitcases ' + bags + ' | stops ' + q.get('stops');
  }
})();

(function () {
  // preselect the vehicle chosen on the fleet page
  var b = document.getElementById('book-form');
  if (!b) return;
  var v = new URLSearchParams(location.search).get('vehicle'), s = b.elements['Vehicle'];
  if (!v || !s) return;
  for (var i = 0; i < s.options.length; i++) if (s.options[i].dataset.key === v) { s.selectedIndex = i; break; }
})();

(function () {
  // KakaoTalk has no public link for a personal ID: copy the ID and tell the visitor what to do
  var toast = document.querySelector('.toast'), timer;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-copy]');
    if (!a) return;
    e.preventDefault();
    var id = a.getAttribute('data-copy'), msg = a.getAttribute('data-msg') || (toast ? toast.dataset.copied : id);
    if (toast) toast.classList.toggle('toast-wc', a.getAttribute('data-tone') === 'wc');
    var show = function () {
      if (!toast) return;
      toast.textContent = msg; toast.classList.add('show');
      clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('show'); }, 4000);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(id).then(show, show);
    else show();
  });
})();

/* language picker: close on outside click / Escape */
(function () {
  var d = document.querySelector('.lang-pick');
  if (!d) return;
  document.addEventListener('click', function (e) { if (d.open && !d.contains(e.target)) d.open = false; });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') d.open = false; });
})();

/* showroom: game-style vehicle select on a turning ring */
(function () {
  var st = document.querySelector('.sr-stage');
  if (!st) return;
  var root = st.closest('.showroom'), track = st.querySelector('.sr-track');
  var cars = [].slice.call(st.querySelectorAll('.sr-car'));
  var panels = [].slice.call(root.querySelectorAll('.sr-panel'));
  var dots = [].slice.call(root.querySelectorAll('.sr-dot'));
  var n = cars.length, rot = 0, inView = false;
  var mod = function (a) { return ((a % n) + n) % n; };
  function render() {
    root.style.setProperty('--rot', rot);
    var a = mod(rot);
    cars.forEach(function (c, i) {
      var d = Math.min(mod(i - a), mod(a - i));
      c.classList.toggle('is-active', d === 0);
      c.classList.toggle('is-side', d === 1);
      c.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
    });
    panels.forEach(function (p, i) { p.hidden = i !== a; });
    dots.forEach(function (b, i) { if (i === a) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  }
  function go(step) { rot += step; render(); }
  function goTo(i) {
    var a = mod(rot), f = mod(i - a), b = mod(a - i);
    go(f <= b ? f : -b);
  }
  root.querySelector('.sr-prev').addEventListener('click', function () { go(-1); });
  root.querySelector('.sr-next').addEventListener('click', function () { go(1); });
  cars.forEach(function (c, i) { c.addEventListener('click', function () { goTo(i); }); });
  dots.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { inView = es[0].isIntersecting; }, { threshold: 0.4 }).observe(st);
  }
  document.addEventListener('keydown', function (e) {
    var t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;
    if (!inView && !st.contains(t)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  var x0 = null;
  st.addEventListener('pointerdown', function (e) { x0 = e.clientX; });
  st.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });
  render();
})();

/* booking page: preselect the vehicle from #key */
(function () {
  var sel = document.querySelector('#book-form select[name="Vehicle"]');
  if (!sel || !location.hash) return;
  var o = sel.querySelector('option[data-key="' + location.hash.slice(1) + '"]');
  if (o) sel.value = o.value;
})();

/* booking: the transfer plan price follows the chosen vehicle */
(function () {
  var b = document.getElementById('book-form');
  if (!b) return;
  var v = b.elements['Vehicle'], p = b.elements['Plan'];
  if (!v || !p) return;
  var sync = function () {
    var o = v.options[v.selectedIndex], price = o && (window.aurumSale(o.dataset.key) || o.dataset.price);
    var t = p.options[0], lab = price ? 'USD' + price : p.dataset.quote;
    t.textContent = p.dataset.std + ' ' + lab;
    t.value = 'Transfer ' + (price ? 'USD' + price : 'price on request');
  };
  v.addEventListener('change', sync);
  setTimeout(sync, 0);
})();

/* home: quick booking widget with live price */
(function () {
  var w = document.querySelector('form.bw');
  if (!w) return;
  var price = w.querySelector('.bw-price'), N = +w.dataset.night, est = w.elements['Estimated price'];
  var night = function (t) { if (!t) return false; var h = parseInt(t.split(':')[0], 10); return h < 6; };
  var upd = function () {
    var v = w.elements['Vehicle'], o = v.options[v.selectedIndex], p = +o.dataset.price, reg = p, sale = window.aurumSale(o.dataset.key);
    if (sale) p = sale;
    var add = night(w.elements['Time'].value) ? N : 0;
    var txt = p ? 'USD' + (p + add) : w.dataset.quote;
    price.innerHTML = '';
    if (sale) { var b = document.createElement('span'); b.className = 'bw-sale'; b.textContent = 'SALE ~12/31'; price.appendChild(b);
      var s = document.createElement('s'); s.textContent = 'USD' + (reg + add); price.appendChild(s); }
    price.appendChild(document.createTextNode(txt));
    est.value = p ? txt + (sale ? ' (SALE until 12/31)' : '') : 'price on request';
  };
  w.addEventListener('change', upd); w.addEventListener('input', upd); upd();
})();

/* "Book this vehicle": open the home booking form with the vehicle chosen */
(function () {
  var f = document.getElementById('quick-book');
  if (!f) return;
  var pick = function (k) {
    var s = f.elements['Vehicle'];
    if (!s || !k) return;
    for (var i = 0; i < s.options.length; i++) if (s.options[i].dataset.key === k) {
      s.selectedIndex = i; s.dispatchEvent(new Event('change', { bubbles: true })); break;
    }
  };
  var go = function () { f.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  var q = new URLSearchParams(location.search).get('vehicle');
  if (q) { pick(q); setTimeout(go, 60); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-vehicle]');
    if (!a) return;
    e.preventDefault(); pick(a.dataset.vehicle); go();
  });
})();
