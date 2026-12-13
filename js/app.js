/* Ariyan XML Hub — storefront + member dashboard (vanilla SPA) */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var S = { user: null, set: { tgUrl: 'https://t.me/zoom_2_0_1', bkashNum: '', nagadNum: '', referAmount: '10', referStatus: 'YES', notice: '' }, products: [], stats: null, loaded: false, cat: 'all', q: '', sort: 'new' };
  try { S.user = JSON.parse(localStorage.getItem('axh_user') || 'null'); } catch (e) { }

  /* ---------- helpers ---------- */
  var P = {
    home: 'M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z', files: 'M4 4h6l2 3h8v13H4z', wallet: 'M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l2-3h12v3M16 14h2',
    users: 'M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM21 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8', gift: 'M20 12v10H4V12M2 7h20v5H2zM12 22V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7zM12 7h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7z',
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9', dl: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3', crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5z', send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z', check: 'M20 6L9 17l-5-5', plus: 'M12 5v14M5 12h14',
    up: 'M12 19V5M5 12l7-7 7 7', down: 'M12 5v14M19 12l-7 7-7-7', shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', zap: 'M13 2L3 14h9l-1 8 10-12h-9z', lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
    star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3L8 14.2 3 9.3l6.9-1z', x: 'M18 6L6 18M6 6l12 12', hist: 'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7v5l3 2', cam: 'M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    play: 'M5 3l14 9-14 9z', arrow: 'M5 12h14M12 5l7 7-7 7', eye: 'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', inf: 'M18.2 8.2a4 4 0 1 0 0 7.6c2-1 3.8-5 5-7.6M5.8 15.8a4 4 0 1 1 0-7.6c2 1 3.8 5 5 7.6'
  };
  function ic(n) { return '<svg class="i" viewBox="0 0 24 24"><path d="' + (P[n] || '') + '"/></svg>'; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bn(n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }
  function money(n) { n = Number(n) || 0; return '৳' + (n % 1 ? n.toFixed(2) : n).toLocaleString('en-IN'); }
  function ext(p) { var m = /\.([a-z0-9]{2,5})$/i.exec(p.fname || ''); return (m ? m[1] : 'xml').toUpperCase(); }
  function toast(m, k) { var e = document.createElement('div'); e.className = 'toast ' + (k || ''); e.textContent = m; $('#toasts').appendChild(e); setTimeout(function () { e.remove(); }, 3200); }
  function copy(t, msg) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { toast(msg || 'কপি হয়েছে', 'ok'); }).catch(function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); toast(msg || 'কপি হয়েছে', 'ok'); } catch (e) { } a.remove(); }); }
  window.AX = { copy: copy };
  function api(payload) {
    if (S.user && S.user.token) payload.login_pass = S.user.token;
    return fetch('/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.error === 'auth' && S.user) { logout(true); }
      return d;
    });
  }
  function saveUser() { localStorage.setItem('axh_user', JSON.stringify(S.user)); }
  function logout(silent) { S.user = null; localStorage.removeItem('axh_user'); if (!silent) toast('লগআউট হয়েছে'); go('/'); if (silent) toast('আবার লগইন করুন', 'er'); }
  function level(o, r) { return (o >= 20 || r >= 20) ? 5 : (o >= 10 || r >= 10) ? 4 : (o >= 5 || r >= 5) ? 3 : (o >= 2 || r >= 2) ? 2 : 1; }
  var LV = { 1: ['VIP 1', 'Starter', '#e5e7eb', '#9ca3af'], 2: ['VIP 2', 'Bronze', '#f0b27a', '#b8651b'], 3: ['VIP 3', 'Silver', '#f3f4f6', '#a8b3c4'], 4: ['VIP 4', 'Gold', '#ffe39a', '#d58a1a'], 5: ['VIP 5', 'Diamond', '#ec4899', '#38bdf8'] };
  var NEXT = { 1: 2, 2: 5, 3: 10, 4: 20, 5: 20 };
  function tg() { return S.set.tgUrl || 'https://t.me/zoom_2_0_1'; }

  /* ---------- router ---------- */
  function go(path, replace) { if (location.pathname + location.search !== path) history[replace ? 'replaceState' : 'pushState']({}, '', path); route(); window.scrollTo(0, 0); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return;
    if (e.metaKey || e.ctrlKey) return; e.preventDefault(); go(a.getAttribute('href'));
  });
  window.addEventListener('popstate', route);
  function route() {
    var p = location.pathname, m;
    if (!S.loaded) { shell('<div class="wrap" style="padding-top:40px"><div class="grid g4"><div class="skel"></div><div class="skel"></div><div class="skel"></div><div class="skel"></div></div></div>', p); return; }
    if ((m = /^\/file\/(\d+)/.exec(p))) return pageFile(parseInt(m[1], 10));
    if (/^\/dashboard/.test(p)) { if (!S.user) { go('/', true); return openAuth('login'); } return pageDash(); }
    if (/^\/vip/.test(p)) { go('/#vip', true); return; }
    pageHome();
    if (location.hash) setTimeout(function () { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth' }); }, 80);
  }

  /* ---------- shell ---------- */
  function header(p) {
    var u = S.user;
    return '<header class="hdr"><div class="wrap"><a class="logo" href="/" data-l><span class="mk">' + ic('crown').replace('class="i"', 'class="i" style="width:22px;height:22px"') + '</span><span>Ariyan XML Hub<small>PREMIUM</small></span></a>' +
      '<nav class="nav"><a href="/" data-l class="' + (p === '/' ? 'on' : '') + '">Home</a><a href="/#files" data-l>Files</a><a href="/#guide" data-l>Guide</a><a href="/#vip" data-l>VIP</a><a href="' + esc(tg()) + '" target="_blank" rel="noopener">Telegram</a></nav><div class="sp"></div>' +
      (u ? '<a class="pill" href="/dashboard" data-l>' + ic('wallet') + '<b>' + money(u.balance) + '</b></a><a href="/dashboard" data-l class="btn ghost sm">' + ic('user') + '<span class="nm">' + esc((u.name || 'Account').split(' ')[0]) + '</span></a>'
        : '<button class="btn ghost sm" onclick="AX.auth(\'login\')">Login</button><button class="btn gold sm" onclick="AX.auth(\'register\')">Register</button>') + '</div></header>';
  }
  function footer() {
    return '<footer class="ftr"><div class="wrap"><div><b class="gold" style="font-size:16px">Ariyan XML Hub</b><div>© ' + new Date().getFullYear() + ' সর্বস্বত্ব সংরক্ষিত</div></div><a class="btn ghost sm" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('send') + ' Telegram সাপোর্ট</a></div></footer>';
  }
  function tabbar(p) {
    var t = S.user ? [['/', 'home', 'Home'], ['/#files', 'files', 'Files'], ['/dashboard', 'wallet', 'Wallet'], [tg(), 'send', 'Telegram'], ['/dashboard?tab=profile', 'user', 'Account']] : [['/', 'home', 'Home'], ['/#files', 'files', 'Files'], ['/#guide', 'play', 'Guide'], [tg(), 'send', 'Telegram']];
    if (/^\/dashboard/.test(p)) return '';
    return '<nav class="tabbar">' + t.map(function (x) { var ext = /^http/.test(x[0]); return '<a href="' + esc(x[0]) + '"' + (ext ? ' target="_blank" rel="noopener"' : ' data-l') + ' class="' + (x[0] === p ? 'on' : '') + '">' + ic(x[1]) + x[2] + '</a>'; }).join('') + '</nav>';
  }
  function shell(html, p) {
    p = p || location.pathname;
    $('#app').innerHTML = (S.set.notice ? '<div class="notice"><div class="wrap">' + ic('bell') + ' ' + esc(S.set.notice) + '</div></div>' : '') + header(p) + '<main class="fade">' + html + '</main>' + footer() + tabbar(p);
  }

  /* ---------- cards ---------- */
  function cover(p, cls) {
    return '<div class="cv ' + (p.cover ? '' : 'gen') + ' ' + (cls || '') + '">' + (p.cover ? '<img loading="lazy" src="/cover/' + esc(p.cover) + '" alt="">' : '<b>' + esc(ext(p)) + '</b>') +
      '<span class="tag ' + (p.price > 0 ? '' : 'free') + '">' + (p.price > 0 ? 'PREMIUM' : 'FREE') + '</span>' + (p.sales ? '<span class="tag r">' + ic('dl') + ' ' + p.sales + '</span>' : '') + '</div>';
  }
  function card(p) {
    return '<a class="pc" href="/file/' + p.id + '" data-l>' + cover(p) + '<div class="pb"><h3>' + esc(p.title) + '</h3><div class="meta">' + (p.cat ? '<span>' + esc(p.cat) + '</span>' : '') + '<span>' + esc(ext(p)) + ' ফাইল</span></div><div class="pr"><span class="price">' + (p.price > 0 ? money(p.price) : 'ফ্রি') + '</span><span class="btn gold sm">' + (p.price > 0 ? 'কিনুন' : 'নিন') + ' ' + ic('arrow') + '</span></div></div></a>';
  }

  /* ---------- home ---------- */
  function filtered() {
    var l = S.products.slice(), q = S.q.trim().toLowerCase();
    if (S.cat !== 'all') l = l.filter(function (p) { return p.cat === S.cat; });
    if (q) l = l.filter(function (p) { return (p.title + ' ' + (p.descr || '') + ' ' + (p.cat || '')).toLowerCase().indexOf(q) > -1; });
    if (S.sort === 'low') l.sort(function (a, b) { return a.price - b.price; }); else if (S.sort === 'pop') l.sort(function (a, b) { return b.sales - a.sales; });
    return l;
  }
  function fileGrid() {
    var l = filtered();
    return l.length ? '<div class="grid g4">' + l.map(card).join('') + '</div>' : '<div class="empty">' + (S.products.length ? 'কোনো ফাইল পাওয়া যায়নি।' : 'শীঘ্রই নতুন XML ফাইল আসছে। আপডেটের জন্য আমাদের Telegram-এ যুক্ত থাকুন।') + '<br><br><a class="btn gold" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('send') + ' Telegram-এ যুক্ত হন</a></div>';
  }
  function chips() {
    var cats = []; S.products.forEach(function (p) { if (p.cat && cats.indexOf(p.cat) < 0) cats.push(p.cat); });
    return ['all'].concat(cats).map(function (c) { return '<button class="chip ' + (S.cat === c ? 'on' : '') + '" onclick="AX.cat(this)" data-c="' + esc(c) + '">' + (c === 'all' ? 'সব ফাইল' : esc(c)) + '</button>'; }).join('');
  }
  window.AX.cat = function (b) { S.cat = b.getAttribute('data-c'); $('#chips').innerHTML = chips(); $('#fg').innerHTML = fileGrid(); };
  window.AX.search = function (v) { S.q = v; $('#fg') && ($('#fg').innerHTML = fileGrid()); };
  window.AX.sort = function (v) { S.sort = v; $('#fg').innerHTML = fileGrid(); };
  window.AX.heroSearch = function () { var v = $('#hs').value; S.q = v; if ($('#fi')) $('#fi').value = v; $('#fg').innerHTML = fileGrid(); $('#files').scrollIntoView({ behavior: 'smooth' }); };

  function pageHome() {
    var st = S.stats || { users: 0, files: S.products.length, sales: 0 };
    var steps = [['user', '১. রেজিস্ট্রেশন', 'Register বাটনে ক্লিক করে নাম, ইমেইল, মোবাইল ও পাসওয়ার্ড দিয়ে ফ্রি অ্যাকাউন্ট খুলুন।'], ['wallet', '২. ওয়ালেট রিচার্জ', 'বিকাশ/নগদে Send Money করে TrxID জমা দিন। অ্যাডমিন যাচাই করলেই ব্যালেন্স যোগ হবে।'], ['dl', '৩. ফাইল কিনুন', 'পছন্দের XML-এ ক্লিক করে কিনুন। সাথে সাথে ডাউনলোড, পরে অর্ডার থেকে আবারও পাবেন।'], ['gift', '৪. রেফার করে আয়', 'বন্ধুকে ইনভাইট করুন। তার প্রতিটি সফল অর্ডারে আপনি পাবেন ' + bn(S.set.referAmount) + ' টাকা বোনাস।']];
    var tiers = [1, 2, 3, 4, 5].map(function (l) { var need = { 1: 'নতুন সদস্য', 2: '২টি অর্ডার/রেফার', 3: '৫টি অর্ডার/রেফার', 4: '১০টি অর্ডার/রেফার', 5: '২০টি অর্ডার/রেফার' }[l]; return '<div class="vt l' + l + '"><div class="crown">' + (l > 3 ? '👑' : ic('star')) + '</div><h4>' + LV[l][0] + ' · ' + LV[l][1] + '</h4><p>' + need + '</p><p style="color:var(--gold2);font-weight:700;margin-top:8px">' + (l === 1 ? 'স্ট্যান্ডার্ড ব্যাজ' : 'প্রিমিয়াম ফ্রেম ও ব্যাজ') + '</p></div>'; }).join('');
    shell('<section class="hero"><div class="wrap"><span class="badge">' + ic('zap') + ' PREMIUM ALIGHT MOTION XML MARKETPLACE</span>' +
      '<h1>প্রিমিয়াম <span class="gold">XML প্রিসেট</span>,<br>এক ক্লিকে আপনার হাতে</h1><p class="lead">ভাইরাল স্ট্যাটাস, ট্রেন্ডিং ইফেক্ট আর প্রফেশনাল কালার গ্রেডিং — সবকিছু একটি জায়গায়। ওয়ালেটে রিচার্জ করুন, কিনুন, সাথে সাথে ডাউনলোড।</p>' +
      '<div class="search">' + ic('search').replace('class="i"', 'class="i" style="margin:auto 0 auto 10px;color:var(--dim)"') + '<input id="hs" placeholder="ফাইলের নাম লিখে খুঁজুন..." onkeydown="if(event.key===\'Enter\')AX.heroSearch()"><button class="btn gold" onclick="AX.heroSearch()">খুঁজুন</button></div>' +
      '<div class="cta">' + (S.user ? '<a class="btn vio lg" href="/dashboard" data-l>' + ic('wallet') + ' আমার ড্যাশবোর্ড</a>' : '<button class="btn vio lg" onclick="AX.auth(\'register\')">' + ic('user') + ' ফ্রি রেজিস্ট্রেশন</button>') + '<a class="btn ghost lg" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('send') + ' Telegram চ্যানেল</a></div>' +
      '<div class="stats"><div class="stat"><b class="gold">' + bn(st.files) + '+</b><span>XML ফাইল</span></div><div class="stat"><b class="gold">' + bn(st.users) + '+</b><span>সদস্য</span></div><div class="stat"><b class="gold">' + bn(st.sales) + '+</b><span>সফল ডেলিভারি</span></div></div></div></section>' +
      '<section class="sec" id="guide"><div class="wrap"><div class="sh"><div><div class="eyebrow">Getting Started</div><h2>কিভাবে শুরু করবেন</h2><p>মাত্র ৪টি সহজ ধাপে আপনার পছন্দের XML ফাইল পেয়ে যান</p></div><a class="btn ghost" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('play') + ' ভিডিও গাইড (Telegram)</a></div>' +
      '<div class="grid g3">' + steps.map(function (s, i) { return '<div class="card step"><span class="n">' + (i + 1) + '</span><div class="ico">' + ic(s[0]) + '</div><h3>' + s[1] + '</h3><p>' + s[2] + '</p></div>'; }).join('') + '</div></div></section>' +
      '<section class="sec" id="files"><div class="wrap"><div class="sh"><div><div class="eyebrow">Library</div><h2>নতুন XML ফাইল</h2><p>সবচেয়ে ট্রেন্ডিং ও লেটেস্ট প্রিসেট</p></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="fi" class="in" style="width:200px" placeholder="সার্চ..." value="' + esc(S.q) + '" oninput="AX.search(this.value)"><select class="in" style="width:auto" onchange="AX.sort(this.value)"><option value="new">নতুন</option><option value="pop">জনপ্রিয়</option><option value="low">কম দাম</option></select></div></div>' +
      '<div class="chips" id="chips" style="margin-bottom:18px">' + chips() + '</div><div id="fg">' + fileGrid() + '</div></div></section>' +
      '<section class="sec" id="vip"><div class="wrap"><div class="sh"><div><div class="eyebrow">Membership</div><h2>VIP লেভেল সিস্টেম</h2><p>যত বেশি অর্ডার ও রেফার, তত উঁচু লেভেল ও স্পেশাল প্রোফাইল ফ্রেম</p></div></div><div class="vip">' + tiers + '</div></div></section>' +
      '<section class="sec"><div class="wrap"><div class="banner"><div><div class="eyebrow" style="color:var(--gold2)">Refer &amp; Earn</div><h3>আনলিমিটেড রেফার ইনকাম</h3><p>বন্ধুদের ইনভাইট করুন। তাদের প্রতিটি সফল অর্ডারে আপনি পাবেন <b>' + bn(S.set.referAmount) + ' টাকা</b> বোনাস, সরাসরি ওয়ালেটে।</p></div>' + (S.user ? '<a class="btn gold lg" href="/dashboard?tab=refer" data-l>' + ic('gift') + ' আমার রেফার লিংক</a>' : '<button class="btn gold lg" onclick="AX.auth(\'register\')">' + ic('gift') + ' এখনই শুরু করুন</button>') + '</div></div></section>', '/');
  }

  /* ---------- file page ---------- */
  function pageFile(id) {
    var p = S.products.filter(function (x) { return x.id === id; })[0];
    if (!p) { shell('<div class="wrap"><div class="empty" style="margin-top:40px">ফাইলটি পাওয়া যায়নি।<br><br><a class="btn gold" href="/" data-l>হোমে ফিরুন</a></div></div>'); return; }
    document.title = p.title + ' — Ariyan XML Hub';
    var rel = S.products.filter(function (x) { return x.id !== id; }).slice(0, 4);
    shell('<div class="wrap"><div class="crumb"><a href="/" data-l>Home</a> / <a href="/#files" data-l>Files</a> / <span class="dim">' + esc(p.cat || 'XML') + '</span></div><div class="pp"><div>' + cover(p) + '</div><div>' +
      '<span class="badge">' + esc(p.cat || 'XML PRESET') + '</span><h1>' + esc(p.title) + '</h1><p class="mut" style="white-space:pre-wrap">' + esc(p.descr || 'প্রিমিয়াম মানের Alight Motion XML প্রিসেট। কিনে সাথে সাথে ডাউনলোড করুন।') + '</p>' +
      '<div class="feat"><div>' + ic('zap') + ' সাথে সাথে ডাউনলোড</div><div>' + ic('inf') + ' আজীবন অ্যাক্সেস</div><div>' + ic('shield') + ' নিরাপদ ওয়ালেট পেমেন্ট</div><div>' + ic('files') + ' ফরম্যাট: ' + esc(ext(p)) + '</div></div>' +
      '<div class="buybox"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px"><div><div class="mut" style="font-size:12px">মূল্য</div><div class="price">' + (p.price > 0 ? money(p.price) : 'ফ্রি') + '</div></div><div class="mut" style="font-size:12.5px;text-align:right">' + ic('dl') + ' ' + bn(p.sales || 0) + ' জন নিয়েছেন</div></div>' +
      '<button class="btn gold lg block" id="buy" onclick="AX.buy(' + p.id + ',' + p.price + ')">' + ic('wallet') + ' ' + (p.price > 0 ? 'ওয়ালেট দিয়ে কিনুন' : 'ফ্রি ডাউনলোড') + '</button>' +
      '<div class="mut" style="font-size:12px;margin-top:10px;text-align:center">' + (S.user ? 'আপনার ব্যালেন্স: <b style="color:var(--gold2)">' + money(S.user.balance) + '</b>' : 'কিনতে হলে আগে লগইন করুন') + '</div></div>' +
      '<a class="btn ghost block" style="margin-top:12px" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('send') + ' সাহায্য লাগলে Telegram</a></div></div>' +
      (rel.length ? '<div class="sec" style="padding-top:10px"><div class="sh"><h2>আরও ফাইল</h2></div><div class="grid g4">' + rel.map(card).join('') + '</div></div>' : '') + '</div>', '/file');
  }
  window.AX.buy = function (id, price) {
    if (!S.user) { toast('আগে লগইন করুন', 'er'); return openAuth('login'); }
    var go2 = function () {
      var b = $('#buy'); b.disabled = true; var old = b.innerHTML; b.textContent = 'প্রসেস হচ্ছে...';
      api({ action: 'buyProduct', product_id: id }).then(function (d) {
        b.disabled = false; b.innerHTML = old;
        if (d.result === 'success') {
          if (d.new_balance !== undefined) { S.user.balance = d.new_balance; saveUser(); }
          toast('সফল! ডাউনলোড শুরু হচ্ছে', 'ok'); location.href = d.url; setTimeout(route, 600);
        } else if (d.result === 'low_balance') { confirmBox('ব্যালেন্স কম', 'এই ফাইলের জন্য আপনার ওয়ালেটে পর্যাপ্ত ব্যালেন্স নেই। এখন রিচার্জ করবেন?', 'রিচার্জ করুন', function () { go('/dashboard?tab=wallet'); }); }
        else toast(d.msg || 'সমস্যা হয়েছে', 'er');
      }).catch(function () { b.disabled = false; b.innerHTML = old; toast('সংযোগ সমস্যা', 'er'); });
    };
    if (price > 0) confirmBox('ক্রয় নিশ্চিত করুন', money(price) + ' আপনার ওয়ালেট থেকে কাটা হবে।', 'নিশ্চিত করুন', go2); else go2();
  };

  /* ---------- modals ---------- */
  function modal(html) { closeModal(); var m = document.createElement('div'); m.className = 'mo'; m.id = 'mo'; m.innerHTML = '<div class="md">' + html + '</div>'; m.addEventListener('mousedown', function (e) { if (e.target === m) closeModal(); }); document.body.appendChild(m); document.body.style.overflow = 'hidden'; return m; }
  function closeModal() { var m = $('#mo'); if (m) m.remove(); document.body.style.overflow = ''; }
  window.AX.close = closeModal;
  function confirmBox(t, msg, okTxt, fn) { modal('<button class="x" onclick="AX.close()">' + ic('x') + '</button><h3>' + esc(t) + '</h3><p class="mut" style="margin:10px 0 20px">' + esc(msg) + '</p><div style="display:flex;gap:10px"><button class="btn ghost block" onclick="AX.close()">বাতিল</button><button class="btn gold block" id="cok">' + esc(okTxt) + '</button></div>'); $('#cok').onclick = function () { closeModal(); fn(); }; }
  function eye() { return '<button type="button" class="dim" style="position:absolute;right:12px;top:12px" onclick="var i=this.previousElementSibling;i.type=i.type===\'password\'?\'text\':\'password\'">' + ic('eye') + '</button>'; }
  function openAuth(tab, pre) {
    var ref = new URLSearchParams(location.search).get('ref') || localStorage.getItem('axh_ref') || '';
    modal('<button class="x" onclick="AX.close()">' + ic('x') + '</button><h3 class="gold">Ariyan XML Hub</h3><p class="mut" style="font-size:13px">আপনার অ্যাকাউন্টে প্রবেশ করুন অথবা নতুন অ্যাকাউন্ট খুলুন</p>' +
      '<div class="tabs"><button id="t-login" class="' + (tab === 'login' ? 'on' : '') + '" onclick="AX.auth(\'login\')">Login</button><button id="t-register" class="' + (tab === 'register' ? 'on' : '') + '" onclick="AX.auth(\'register\')">Register</button></div>' +
      (tab === 'login' ?
        '<div class="f"><label>ইমেইল</label><input class="in" id="a-email" type="email" autocomplete="email" placeholder="you@gmail.com" value="' + esc(pre || '') + '"></div><div class="f" style="position:relative"><label>পাসওয়ার্ড</label><input class="in" id="a-pass" type="password" autocomplete="current-password" placeholder="••••••" onkeydown="if(event.key===\'Enter\')AX.login()">' + eye() + '</div><div class="err" id="a-err"></div><button class="btn gold block lg" id="a-go" onclick="AX.login()">Login</button><p class="mut" style="font-size:12.5px;text-align:center;margin-top:14px">পাসওয়ার্ড ভুলে গেছেন? <a href="' + esc(tg()) + '" target="_blank" rel="noopener" style="color:var(--gold2);font-weight:700">Telegram-এ জানান</a></p>' :
        '<div class="f"><label>পুরো নাম</label><input class="in" id="r-name" placeholder="আপনার নাম"></div><div class="f"><label>ইমেইল</label><input class="in" id="r-email" type="email" placeholder="you@gmail.com"></div><div class="row2"><div class="f"><label>মোবাইল</label><input class="in" id="r-phone" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX"></div><div class="f"><label>WhatsApp</label><input class="in" id="r-wa" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX"></div></div><div class="row2"><div class="f"><label>জেলা</label><input class="in" id="r-dist" placeholder="জেলা"></div><div class="f"><label>থানা</label><input class="in" id="r-thana" placeholder="থানা"></div></div><div class="f" style="position:relative"><label>পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)</label><input class="in" id="r-pass" type="password" autocomplete="new-password" placeholder="••••••">' + eye() + '</div><div class="f"><label>রেফার কোড (ঐচ্ছিক)</label><input class="in" id="r-ref" placeholder="AR-XXXXXX" value="' + esc(ref) + '"></div><div class="err" id="a-err"></div><button class="btn gold block lg" id="a-go" onclick="AX.register()">অ্যাকাউন্ট খুলুন</button>'));
    var f = $('#a-email') || $('#r-name'); if (f && innerWidth > 700) f.focus();
  }
  window.AX.auth = openAuth;
  window.AX.login = function () {
    var e = $('#a-email').value.trim().toLowerCase(), p = $('#a-pass').value; if (!e || !p) { $('#a-err').textContent = 'ইমেইল ও পাসওয়ার্ড দিন'; return; }
    var b = $('#a-go'); b.disabled = true; b.textContent = 'অপেক্ষা করুন...';
    api({ action: 'login', email: e, password: p }).then(function (d) {
      b.disabled = false; b.textContent = 'Login';
      if (d.result === 'banned') { $('#a-err').textContent = d.msg; return; }
      if (d.error || !d.uid) { $('#a-err').textContent = d.error && d.error !== 'invalid' ? d.error : 'ইমেইল বা পাসওয়ার্ড ভুল'; return; }
      S.user = d; saveUser(); applySettings(d); closeModal(); toast('লগইন সফল হয়েছে', 'ok');
      api({ action: 'loginLog', ip: '', device: /Android|iPhone|iPad/.test(navigator.userAgent) ? 'Mobile' : 'Desktop' });
      if (location.pathname === '/') route(); else route();
    }).catch(function () { b.disabled = false; b.textContent = 'Login'; $('#a-err').textContent = 'সংযোগ সমস্যা'; });
  };
  window.AX.register = function () {
    var v = function (i) { return $('#' + i).value.trim(); }, d0 = { name: v('r-name'), email: v('r-email').toLowerCase(), phone: v('r-phone'), whatsapp: v('r-wa'), district: v('r-dist'), thana: v('r-thana'), password: $('#r-pass').value, referrer: v('r-ref') };
    var er = $('#a-err');
    if (!d0.name) return er.textContent = 'নাম লিখুন';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d0.email)) return er.textContent = 'সঠিক ইমেইল দিন';
    if (!/^01[3-9]\d{8}$/.test(d0.phone)) return er.textContent = 'সঠিক মোবাইল নম্বর দিন (01XXXXXXXXX)';
    if (d0.whatsapp && !/^01[3-9]\d{8}$/.test(d0.whatsapp)) return er.textContent = 'সঠিক WhatsApp নম্বর দিন';
    if (d0.password.length < 6) return er.textContent = 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষর';
    var b = $('#a-go'); b.disabled = true; b.textContent = 'অপেক্ষা করুন...'; d0.action = 'register';
    api(d0).then(function (d) {
      b.disabled = false; b.textContent = 'অ্যাকাউন্ট খুলুন';
      if (d.result === 'success') { toast('রেজিস্ট্রেশন সফল! এখন লগইন করুন', 'ok'); localStorage.removeItem('axh_ref'); openAuth('login', d0.email); }
      else er.textContent = { exists_email: 'এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট আছে', exists_phone: 'এই মোবাইল নম্বর ব্যবহৃত হয়েছে', exists_whatsapp: 'এই WhatsApp নম্বর ব্যবহৃত হয়েছে' }[d.result] || d.msg || 'সমস্যা হয়েছে';
    }).catch(function () { b.disabled = false; b.textContent = 'অ্যাকাউন্ট খুলুন'; er.textContent = 'সংযোগ সমস্যা'; });
  };

  /* ---------- dashboard ---------- */
  var D = { tab: 'overview', orders: null, hist: null, deps: null, wds: null, ref: null, msgs: null, hf: 'All', pm: 'bkash', unread: 0 };
  var TABS = [['overview', 'home', 'ওভারভিউ'], ['files', 'files', 'আমার ফাইল'], ['wallet', 'wallet', 'ওয়ালেট'], ['refer', 'gift', 'রেফার'], ['inbox', 'bell', 'মেসেজ'], ['profile', 'cog', 'সেটিংস']];
  function lvInfo() { var o = D.orders ? D.orders.length : 0, r = D.ref ? D.ref.count : 0; var l = level(o, r); return { l: l, o: o, r: r }; }
  function avatar(u, l, cam) {
    var c = LV[l], img = u.photo ? '<img src="' + esc(u.photo) + '" alt="">' : '<div class="ini">' + esc((u.name || 'A').trim()[0].toUpperCase()) + '</div>';
    return '<div class="av" style="--c1:' + c[2] + ';--c2:' + c[3] + '">' + (l >= 4 ? '<span class="crw">👑</span>' : '') + img + (cam ? '<label class="cam" title="ছবি পরিবর্তন">' + ic('cam') + '<input type="file" accept="image/*" hidden onchange="AX.photo(this)"></label>' : '') + '</div>';
  }
  function dashLoad() {
    return Promise.all([api({ action: 'getOrders' }), api({ action: 'getHistory' }), api({ action: 'getDeposits' }), api({ action: 'getWithdrawals' }), api({ action: 'getReferralStats' }), api({ action: 'getMessages' }), api({ action: 'getUser' })]).then(function (r) {
      D.orders = Array.isArray(r[0]) ? r[0] : []; D.hist = Array.isArray(r[1]) ? r[1] : []; D.deps = Array.isArray(r[2]) ? r[2] : []; D.wds = Array.isArray(r[3]) ? r[3] : []; D.ref = r[4] && r[4].count !== undefined ? r[4] : { count: 0, income: 0 }; D.msgs = Array.isArray(r[5]) ? r[5] : [];
      if (r[6] && r[6].uid) { var tk = S.user.token; S.user = Object.assign(S.user, r[6]); S.user.token = tk; saveUser(); applySettings(r[6]); }
      var seen = parseInt(localStorage.getItem('axh_seen') || '0', 10); D.unread = D.msgs.filter(function (m) { return m.id > seen; }).length;
    });
  }
  function pageDash() {
    var q = new URLSearchParams(location.search).get('tab'); if (q && TABS.some(function (t) { return t[0] === q; })) D.tab = q;
    if (D.orders === null) { shell('<div class="wrap" style="padding-top:30px"><div class="skel" style="height:180px"></div></div>', '/dashboard'); dashLoad().then(pageDash).catch(function () { toast('লোড করতে সমস্যা হয়েছে', 'er'); }); return; }
    var side = '<aside class="side">' + TABS.map(function (t) { return '<a href="/dashboard?tab=' + t[0] + '" data-l class="' + (D.tab === t[0] ? 'on' : '') + '">' + ic(t[1]) + t[2] + (t[0] === 'inbox' && D.unread ? '<span class="dot">' + D.unread + '</span>' : '') + '</a>'; }).join('') + '<button onclick="AX.logout()" style="color:var(--bad)">' + ic('out') + 'লগআউট</button></aside>';
    var tb = '<nav class="tabbar">' + TABS.filter(function (t) { return t[0] !== 'refer'; }).map(function (t) { return '<a href="/dashboard?tab=' + t[0] + '" data-l class="' + (D.tab === t[0] ? 'on' : '') + '">' + ic(t[1]) + t[2].split(' ').pop().slice(0, 7) + (t[0] === 'inbox' && D.unread ? '<span class="dot" style="top:0;right:6px;min-width:16px;height:16px;font-size:9px">' + D.unread + '</span>' : '') + '</a>'; }).join('') + '<a href="/" data-l>' + ic('home') + 'Home</a></nav>';
    var body = { overview: tOverview, files: tFiles, wallet: tWallet, refer: tRefer, inbox: tInbox, profile: tProfile }[D.tab]();
    shell('<div class="wrap"><div class="dash">' + side + '<div id="dbody" style="min-width:0">' + body + '</div></div></div>', '/dashboard');
    var old = $('.tabbar'); if (old) old.remove(); document.body.insertAdjacentHTML('beforeend', tb);
    if (D.tab === 'inbox' && D.msgs.length) { localStorage.setItem('axh_seen', D.msgs[0].id); D.unread = 0; }
  }
  function tOverview() {
    var u = S.user, v = lvInfo(), l = v.l, nx = NEXT[l], prog = l === 5 ? 100 : Math.min(100, Math.round(Math.max(v.o, v.r) / nx * 100));
    return '<div class="prof">' + avatar(u, l, true) + '<div style="flex:1;min-width:200px"><div style="font-size:22px;font-weight:900">' + esc(u.name) + (u.isVerified === 'Yes' ? ' <span style="color:var(--blue)">' + ic('check') + '</span>' : '') + '</div><div class="mut" style="font-size:13px;margin:2px 0 8px">' + esc(u.email) + '</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="vbadge">' + ic('crown') + ' ' + LV[l][0] + ' · ' + LV[l][1] + '</span><button class="pill" style="padding:5px 12px;font-size:12px" onclick="AX.copy(\'' + esc(u.uid) + '\',\'UID কপি হয়েছে\')">UID ' + esc(u.uid) + ' ' + ic('copy') + '</button></div></div></div>' +
      '<div class="card" style="margin-top:14px"><div style="display:flex;justify-content:space-between;font-size:13px;font-weight:700;margin-bottom:8px"><span style="color:var(--gold2)">' + (l === 5 ? 'সর্বোচ্চ লেভেলে আছেন' : LV[l][0] + ' → ' + LV[l + 1][0]) + '</span><span class="mut">' + bn(Math.max(v.o, v.r)) + '/' + bn(nx) + '</span></div><div class="bar"><i style="width:' + prog + '%"></i></div></div>' +
      '<div class="wal" style="margin-top:14px"><div style="position:relative"><div style="font-size:12px;letter-spacing:2px;opacity:.8;font-weight:700">WALLET BALANCE</div><div class="amt">' + money(u.balance) + '</div><div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><a href="/dashboard?tab=wallet&a=dep" data-l class="btn gold">' + ic('plus') + ' রিচার্জ</a><a href="/dashboard?tab=wallet&a=wd" data-l class="btn ghost" style="background:rgba(255,255,255,.14)">' + ic('up') + ' উত্তোলন</a></div></div></div>' +
      '<div class="kp" style="margin-top:14px"><div class="card"><b class="gold">' + bn(v.o) + '</b><span>অর্ডার</span></div><div class="card"><b class="gold">' + bn(v.r) + '</b><span>রেফার</span></div><div class="card"><b class="gold">' + money(D.ref.income) + '</b><span>বোনাস</span></div></div>' +
      '<div class="sh" style="margin:26px 0 12px"><h2 style="font-size:20px">সাম্প্রতিক ফাইল</h2><a class="btn ghost sm" href="/dashboard?tab=files" data-l>সব দেখুন</a></div>' + (D.orders.length ? D.orders.slice(0, 3).map(orderRow).join('') : '<div class="empty">এখনো কোনো ফাইল কেনেননি।<br><br><a class="btn gold" href="/#files" data-l>ফাইল দেখুন</a></div>') +
      '<div class="card gl" style="margin-top:14px;display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap"><div><b>সাহায্য লাগবে?</b><div class="mut" style="font-size:13px">আমাদের Telegram-এ সরাসরি জানান</div></div><a class="btn vio" href="' + esc(tg()) + '" target="_blank" rel="noopener">' + ic('send') + ' Telegram</a></div>';
  }
  function orderRow(o) {
    return '<div class="li"><div class="th">' + (o.cover ? '<img src="/cover/' + esc(o.cover) + '" alt="">' : 'XML') + '</div><div class="in1"><h4>' + esc(o.title || 'Project') + '</h4><small>' + esc(o.pid) + ' · ' + esc(o.date) + '</small></div>' + (o.url ? '<a class="btn gold sm" href="' + esc(o.url) + '">' + ic('dl') + ' ডাউনলোড</a>' : '<span class="st ' + esc(o.status) + '">' + esc(o.status) + '</span>') + '</div>';
  }
  function tFiles() { return '<div class="sh"><h2>আমার ফাইল</h2><span class="mut">' + bn(D.orders.length) + 'টি</span></div>' + (D.orders.length ? D.orders.map(orderRow).join('') : '<div class="empty">কোনো ফাইল নেই।<br><br><a class="btn gold" href="/#files" data-l>ফাইল দেখুন</a></div>'); }
  function tWallet() {
    var u = S.user, a = new URLSearchParams(location.search).get('a'), hf = D.hf;
    var list = D.hist.filter(function (h) { return hf === 'All' || (hf === 'Deposit' && /Deposit|Credit/.test(h.type)) || (hf === 'Purchase' && h.type === 'Purchase') || (hf === 'Withdraw' && /Withdraw/.test(h.type)) || (hf === 'Referral' && /Referral/.test(h.type)); });
    var num = D.pm === 'bkash' ? S.set.bkashNum : S.set.nagadNum;
    return '<div class="wal"><div style="position:relative"><div style="font-size:12px;letter-spacing:2px;opacity:.8;font-weight:700">AVAILABLE BALANCE</div><div class="amt">' + money(u.balance) + '</div></div></div>' +
      '<div class="sub" style="margin-top:16px"><button class="chip ' + (a !== 'wd' && a !== 'hist' ? 'on' : '') + '" onclick="AX.wsub(\'dep\')">' + ic('plus') + ' রিচার্জ</button><button class="chip ' + (a === 'wd' ? 'on' : '') + '" onclick="AX.wsub(\'wd\')">' + ic('up') + ' উত্তোলন</button><button class="chip ' + (a === 'hist' ? 'on' : '') + '" onclick="AX.wsub(\'hist\')">' + ic('hist') + ' হিস্ট্রি</button></div>' +
      (a === 'wd' ? wdForm() : a === 'hist' ? '<div class="chips" style="margin-bottom:12px">' + ['All', 'Deposit', 'Purchase', 'Withdraw', 'Referral'].map(function (f) { return '<button class="chip ' + (hf === f ? 'on' : '') + '" onclick="AX.hf(\'' + f + '\')">' + f + '</button>'; }).join('') + '</div>' + (list.length ? list.map(function (h) { var p = h.amt >= 0; return '<div class="li"><div class="th" style="background:' + (p ? 'rgba(52,211,153,.2)' : 'rgba(251,113,133,.2)') + ';color:' + (p ? 'var(--ok)' : 'var(--bad)') + '">' + ic(p ? 'down' : 'up') + '</div><div class="in1"><h4>' + esc(h.type) + '</h4><small>' + esc(h.ref || '') + ' · ' + esc(h.date) + '</small></div><div style="text-align:right"><div class="' + (p ? 'amt-p' : 'amt-n') + '">' + (p ? '+' : '−') + money(Math.abs(h.amt)) + '</div>' + (h.status ? '<span class="st ' + esc(h.status) + '">' + esc(h.status) + '</span>' : '') + '</div></div>'; }).join('') : '<div class="empty">কোনো লেনদেন নেই</div>') :
        '<div class="card"><h3 style="margin-bottom:4px">ওয়ালেট রিচার্জ</h3><p class="mut" style="font-size:13px">নিচের নম্বরে Send Money করুন, তারপর TrxID জমা দিন।</p><div class="pm"><button class="bk ' + (D.pm === 'bkash' ? 'on' : '') + '" onclick="AX.pm(\'bkash\')"><div style="color:#e2136e;font-size:18px">bKash</div></button><button class="ng ' + (D.pm === 'nagad' ? 'on' : '') + '" onclick="AX.pm(\'nagad\')"><div style="color:#f26522;font-size:18px">Nagad</div></button></div>' +
        '<div class="copyrow"><span>' + esc(num) + '</span><button class="btn gold sm" onclick="AX.copy(\'' + esc(num) + '\',\'নম্বর কপি হয়েছে\')">' + ic('copy') + ' কপি</button></div><div style="font-size:12.5px" class="mut"><p style="margin:12px 0 6px">১) উপরের নম্বরে <b style="color:#fff">Send Money</b> করুন (Payment নয়)</p><p>২) TrxID কপি করে নিচে দিন ও সাবমিট করুন</p><p>৩) অ্যাডমিন যাচাই করলে ব্যালেন্স যোগ হবে</p></div><div class="f" style="margin-top:14px"><label>TrxID</label><input class="in" id="trx" placeholder="যেমন: 9A8B7C6D5E" style="text-transform:uppercase"></div><div class="err" id="werr"></div><button class="btn gold block lg" onclick="AX.dep()">সাবমিট করুন</button></div>' +
        (D.deps.length ? '<h3 style="margin:22px 0 10px">আমার রিচার্জ রিকোয়েস্ট</h3>' + D.deps.map(function (d) { return '<div class="li"><div class="in1"><h4>' + esc(d.trxid) + '</h4><small>' + esc(d.date) + '</small></div><div style="text-align:right">' + (d.amount > 0 ? '<div class="amt-p">' + money(d.amount) + '</div>' : '') + '<span class="st ' + esc(d.status) + '">' + esc(d.status) + '</span></div></div>'; }).join('') : ''));
  }
  function wdForm() {
    var u = S.user, ok = u.hasWithdrawPass && u.birthday !== undefined;
    return '<div class="card"><h3 style="margin-bottom:4px">টাকা উত্তোলন</h3><p class="mut" style="font-size:13px">সর্বনিম্ন ৳১০০, সর্বোচ্চ ৳১০,০০০। উত্তোলন পাসওয়ার্ড সেট করা থাকতে হবে।</p>' + (u.hasWithdrawPass ? '' : '<div class="card gl" style="margin:12px 0;font-size:13px">প্রথমে <a href="/dashboard?tab=profile" data-l style="color:var(--gold2);font-weight:700">সেটিংস</a> থেকে উত্তোলন পাসওয়ার্ড ও জন্ম তারিখ সেট করুন।</div>') +
      '<div class="pm"><button class="bk ' + (D.pm === 'bkash' ? 'on' : '') + '" onclick="AX.pm(\'bkash\')"><div style="color:#e2136e;font-size:18px">bKash</div></button><button class="ng ' + (D.pm === 'nagad' ? 'on' : '') + '" onclick="AX.pm(\'nagad\')"><div style="color:#f26522;font-size:18px">Nagad</div></button></div>' +
      '<div class="f"><label>' + (D.pm === 'bkash' ? 'bKash' : 'Nagad') + ' নম্বর (Personal)</label><input class="in" id="wn" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX"></div><div class="f"><label>পরিমাণ (৳)</label><input class="in" id="wa" inputmode="numeric" placeholder="১০০ - ১০০০০"></div><div class="f"><label>উত্তোলন পাসওয়ার্ড</label><input class="in" id="wp" type="password"></div><div class="err" id="werr"></div><button class="btn gold block lg" onclick="AX.wd()">উত্তোলনের আবেদন করুন</button></div>' +
      (D.wds.length ? '<h3 style="margin:22px 0 10px">আমার উত্তোলন</h3>' + D.wds.map(function (w) { return '<div class="li"><div class="in1"><h4>' + esc(w.method) + ' · ' + esc(w.number) + '</h4><small>' + esc(w.date) + '</small></div><div style="text-align:right"><div class="amt-n">' + money(w.amount) + '</div><span class="st ' + esc(w.status) + '">' + esc(w.status) + '</span></div></div>'; }).join('') : '');
  }
  window.AX.wsub = function (a) { go('/dashboard?tab=wallet&a=' + a); };
  window.AX.hf = function (f) { D.hf = f; pageDash(); };
  window.AX.pm = function (m) { D.pm = m; pageDash(); };
  window.AX.dep = function () {
    var t = $('#trx').value.trim().toUpperCase(); if (t.length < 4) return $('#werr').textContent = 'সঠিক TrxID দিন';
    api({ action: 'addBalance', trxid: t }).then(function (d) {
      if (d.result === 'pending') { toast('রিকোয়েস্ট জমা হয়েছে। যাচাইয়ের পর ব্যালেন্স যোগ হবে।', 'ok'); D.orders = null; go('/dashboard?tab=wallet&a=hist'); }
      else $('#werr').textContent = d.result === 'used' ? 'এই TrxID আগেই ব্যবহৃত হয়েছে' : d.result === 'invalid' ? 'TrxID সঠিক নয় (শুধু ইংরেজি অক্ষর ও সংখ্যা)' : (d.msg || 'সমস্যা হয়েছে');
    });
  };
  window.AX.wd = function () {
    var n = $('#wn').value.trim(), a = parseFloat($('#wa').value), p = $('#wp').value;
    if (!/^01[3-9]\d{8}$/.test(n)) return $('#werr').textContent = 'সঠিক নম্বর দিন'; if (!(a >= 100 && a <= 10000)) return $('#werr').textContent = 'পরিমাণ ১০০ থেকে ১০০০০ এর মধ্যে হতে হবে'; if (!p) return $('#werr').textContent = 'উত্তোলন পাসওয়ার্ড দিন';
    api({ action: 'withdraw', method: D.pm, number: n, amount: a, auth_pass: p }).then(function (d) {
      if (d.result === 'success') { toast('আবেদন জমা হয়েছে', 'ok'); D.orders = null; go('/dashboard?tab=wallet&a=hist'); }
      else $('#werr').textContent = d.result === 'low_balance' ? 'ব্যালেন্স কম' : (d.msg || 'সমস্যা হয়েছে');
    });
  };
  function tRefer() {
    var link = location.origin + '/?ref=' + S.user.uid, amt = bn(S.set.referAmount), txt = encodeURIComponent('Ariyan XML Hub-এ প্রিমিয়াম XML প্রিসেট পাচ্ছি! আমার লিংক দিয়ে জয়েন করুন: ' + link);
    return '<div class="banner"><div><h3>বন্ধুকে ইনভাইট করুন, আয় করুন</h3><p>আপনার লিংকে রেজিস্ট্রেশন করা বন্ধুর প্রথম সফল অর্ডারে আপনি পাবেন <b>' + amt + ' টাকা</b>।</p></div></div>' +
      '<div class="kp" style="margin:14px 0"><div class="card"><b class="gold">' + bn(D.ref.count) + '</b><span>মোট রেফার</span></div><div class="card"><b class="gold">' + money(D.ref.income) + '</b><span>মোট আয়</span></div><div class="card"><b class="gold">' + amt + '৳</b><span>প্রতি অর্ডারে</span></div></div>' +
      '<div class="card"><div class="mut" style="font-size:12px;margin-bottom:6px;font-weight:700">আপনার রেফার লিংক</div><div class="copyrow" style="font-size:13px;letter-spacing:0;word-break:break-all"><span>' + esc(link) + '</span></div><div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap"><button class="btn gold" onclick="AX.copy(\'' + esc(link) + '\',\'লিংক কপি হয়েছে\')">' + ic('copy') + ' কপি</button><a class="btn vio" target="_blank" rel="noopener" href="https://t.me/share/url?url=' + encodeURIComponent(link) + '&text=' + txt + '">' + ic('send') + ' Telegram</a><a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=' + txt + '">WhatsApp</a></div></div>';
  }
  function tInbox() { return '<div class="sh"><h2>মেসেজ</h2></div>' + (D.msgs.length ? D.msgs.map(function (m) { return '<div class="card" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:10px"><b>' + esc(m.title) + '</b><small class="dim">' + esc(m.date) + '</small></div><p class="mut" style="margin-top:6px;white-space:pre-wrap;font-size:14px">' + esc(m.body) + '</p></div>'; }).join('') : '<div class="empty">কোনো মেসেজ নেই</div>'); }
  function tProfile() {
    var u = S.user, v = lvInfo();
    return '<div class="sh"><h2>সেটিংস</h2></div><div class="card" style="display:flex;gap:16px;align-items:center;margin-bottom:14px">' + avatar(u, v.l, true) + '<div><b>' + esc(u.name) + '</b><div class="mut" style="font-size:13px">ছবির ক্যামেরা আইকনে ক্লিক করে ছবি বদলান</div></div></div>' +
      '<div class="card"><div class="f"><label>ইমেইল (পরিবর্তনযোগ্য নয়)</label><input class="in" value="' + esc(u.email) + '" disabled></div><div class="f"><label>নাম</label><input class="in" id="p-name" value="' + esc(u.name) + '"></div><div class="row2"><div class="f"><label>মোবাইল</label><input class="in" id="p-phone" value="' + esc(u.phone) + '" maxlength="11"></div><div class="f"><label>WhatsApp</label><input class="in" id="p-wa" value="' + esc(u.wa || '') + '" maxlength="11"></div></div><div class="row2"><div class="f"><label>জেলা</label><input class="in" id="p-dist" value="' + esc(u.dist || '') + '"></div><div class="f"><label>থানা</label><input class="in" id="p-thana" value="' + esc(u.thana || '') + '"></div></div><div class="f"><label>জন্ম তারিখ</label><input class="in" id="p-bd" type="date" value="' + esc(u.birthday || '') + '" style="color-scheme:dark"></div>' +
      '<div class="f"><label>নতুন লগইন পাসওয়ার্ড (ঐচ্ছিক)</label><input class="in" id="p-pass" type="password" placeholder="খালি রাখলে পরিবর্তন হবে না"></div>' + (u.hasWithdrawPass ? '<div class="f"><label>পুরাতন উত্তোলন পাসওয়ার্ড</label><input class="in" id="p-owp" type="password"></div>' : '') + '<div class="f"><label>' + (u.hasWithdrawPass ? 'নতুন ' : '') + 'উত্তোলন পাসওয়ার্ড (ঐচ্ছিক)</label><input class="in" id="p-wp" type="password" placeholder="কমপক্ষে ৪ অক্ষর"></div><div class="err" id="perr"></div><button class="btn gold block lg" onclick="AX.save()">আপডেট করুন</button></div>' +
      '<button class="btn danger block" style="margin-top:14px" onclick="AX.logout()">' + ic('out') + ' লগআউট</button>';
  }
  window.AX.save = function () {
    var v = function (i) { return ($('#' + i) || { value: '' }).value.trim(); };
    api({ action: 'updateProfile', name: v('p-name'), phone: v('p-phone'), whatsapp: v('p-wa'), district: v('p-dist'), thana: v('p-thana'), birthday: v('p-bd'), password: $('#p-pass').value, old_withdraw_pass: v('p-owp'), withdraw_password: $('#p-wp').value }).then(function (d) {
      if (d.result === 'success') { if (d.token) S.user.token = d.token; toast('প্রোফাইল আপডেট হয়েছে', 'ok'); D.orders = null; pageDash(); } else $('#perr').textContent = d.msg || 'সমস্যা হয়েছে';
    });
  };
  window.AX.photo = function (inp) {
    var f = inp.files[0]; if (!f) return; if (f.size > 1.5e6) return toast('ছবি ১.৫MB এর কম হতে হবে', 'er');
    fetch('/avatar', { method: 'POST', headers: { 'Content-Type': f.type, Authorization: 'Bearer ' + S.user.token }, body: f }).then(function (r) { return r.json(); }).then(function (d) {
      if (d.url) { S.user.photo = d.url; saveUser(); toast('ছবি আপডেট হয়েছে', 'ok'); pageDash(); } else toast(d.error || 'আপলোড ব্যর্থ', 'er');
    }).catch(function () { toast('আপলোড ব্যর্থ', 'er'); });
  };
  window.AX.logout = function () { confirmBox('লগআউট', 'আপনি কি লগআউট করতে চান?', 'লগআউট', function () { D.orders = null; logout(); }); };

  /* ---------- boot ---------- */
  function applySettings(d) { ['bkashNum', 'nagadNum', 'referAmount', 'referStatus', 'tgUrl', 'notice'].forEach(function (k) { if (d && d[k] !== undefined) S.set[k] = d[k]; }); }
  var rf = new URLSearchParams(location.search).get('ref'); if (rf) localStorage.setItem('axh_ref', rf);
  route();
  Promise.all([api({ action: 'getSystemSettings' }), api({ action: 'getProducts' }), api({ action: 'getPublicStats' })]).then(function (r) {
    applySettings(r[0]); S.products = Array.isArray(r[1]) ? r[1] : []; S.stats = r[2]; S.loaded = true; route();
  }).catch(function () { S.loaded = true; route(); });
})();
