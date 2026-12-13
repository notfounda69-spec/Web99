/* Ariyan XML Hub — dynamic file store: list, product page, buy */
(function () {
  var TG = 'https://t.me/zoom_2_0_1';
  var products = [], loaded = false;
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function bn(n) { return String(n).replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }
  function ext(p) { var m = /\.([a-z0-9]{2,5})$/i.exec(p.fname || ''); return (m ? m[1] : 'xml').toUpperCase(); }
  function priceTxt(p) { return p.price > 0 ? '৳' + bn(p.price) : 'ফ্রি'; }
  function cover(p) { return '<div class="ax-cover"><em>' + (p.price > 0 ? 'PREMIUM' : 'FREE') + '</em><b>' + esc(ext(p)) + '</b></div>'; }
  function card(p) {
    return '<div class="ax-card" onclick="axOpen(' + p.id + ')">' + cover(p) + '<div class="ax-body"><h4>' + esc(p.title) + '</h4>' +
      '<div class="ax-row"><span class="ax-price">' + priceTxt(p) + '</span><button class="ax-btn" onclick="event.stopPropagation();axOpen(' + p.id + ')">' + (p.price > 0 ? 'কিনুন' : 'নিন') + '</button></div></div></div>';
  }
  function render() {
    var L = document.getElementById('aru9x-latest'), P = document.getElementById('aru9x-popular');
    if (L) L.innerHTML = '<div class="ax-sec-title">নতুন XML ফাইল</div>' + (products.length
      ? '<div class="ax-grid">' + products.map(card).join('') + '</div>'
      : '<div class="ax-empty">এখনো কোনো ফাইল আপলোড হয়নি।<br>নতুন ফাইলের আপডেট পেতে আমাদের টেলিগ্রামে যুক্ত থাকুন।<br><a class="ax-btn" href="' + TG + '" target="_blank" rel="noopener">Telegram এ যুক্ত হন</a></div>');
    if (P) P.innerHTML = products.slice(0, 6).map(function (p) {
      return '<div class="ax-pop" onclick="axOpen(' + p.id + ')"><div class="t">' + esc(ext(p)) + '</div><div><h5>' + esc(p.title) + '</h5><small>' + priceTxt(p) + '</small></div></div>';
    }).join('') || '<div class="ax-empty" style="padding:16px">কোনো ফাইল নেই</div>';
  }
  function load() {
    return fetch('/api', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'getProducts' }) })
      .then(function (r) { return r.json(); }).then(function (l) { products = Array.isArray(l) ? l : []; loaded = true; render(); route(); })
      .catch(function () { loaded = true; render(); });
  }
  function page() {
    var el = document.getElementById('ax-page');
    if (!el) { el = document.createElement('div'); el.id = 'ax-page'; document.body.appendChild(el); }
    return el;
  }
  window.axClose = function () { page().classList.remove('on'); document.body.style.overflow = ''; if (/^\/file\//.test(location.pathname)) history.pushState({}, '', '/'); };
  window.axOpen = function (id, noPush) {
    var p = products.filter(function (x) { return x.id === id; })[0], el = page();
    if (!p) { el.innerHTML = '<div class="ax-wrap"><button class="ax-back" onclick="axClose()">← ফিরে যান</button><div class="ax-empty" style="margin-top:16px">ফাইলটি পাওয়া যায়নি।</div></div>'; el.classList.add('on'); return; }
    if (!noPush) history.pushState({ f: id }, '', '/file/' + id);
    document.title = p.title + ' - Ariyan XML Hub';
    el.innerHTML = '<div class="ax-wrap"><button class="ax-back" onclick="axClose()">← ফিরে যান</button>' +
      '<div class="ax-hero">' + cover(p) + '</div>' +
      '<div class="ax-panel"><h1>' + esc(p.title) + '</h1>' + (p.descr ? '<p>' + esc(p.descr) + '</p>' : '') +
      '<div class="ax-feat"><div>📁 ফরম্যাট: ' + esc(ext(p)) + '</div><div>⚡ পেমেন্টের সাথে সাথে ডাউনলোড</div><div>🔒 ওয়ালেট ব্যালেন্সে নিরাপদ পেমেন্ট</div><div>♾️ একবার কিনলে আজীবন ডাউনলোড</div></div></div>' +
      '<div class="ax-panel"><b>কিভাবে কিনবেন?</b><p>১) লগইন করুন  ২) ওয়ালেটে রিচার্জ করুন  ৩) নিচের বাটনে ক্লিক করে ফাইল নিন।</p><a class="ax-btn ghost" style="display:inline-block;margin-top:6px" href="' + TG + '" target="_blank" rel="noopener">সাহায্য লাগলে Telegram</a></div>' +
      '<div class="ax-buybar"><div><small style="color:#a79fc4">মূল্য</small><div class="ax-price">' + priceTxt(p) + '</div></div><button class="ax-btn big" id="ax-buy" onclick="axBuy(' + p.id + ',' + p.price + ')">' + (p.price > 0 ? '🛒 এখনই কিনুন' : '⬇️ ডাউনলোড করুন') + '</button></div></div>';
    el.classList.add('on'); el.scrollTop = 0; document.body.style.overflow = 'hidden';
  };
  window.axBuy = function (id, price) {
    var u = window.aru9xUser;
    if (!u) { window.aru9xToast('⚠️ আগে লগইন করুন'); axClose(); window.aru9xOpenAccount(); return; }
    if (price > 0 && !confirm('৳' + price + ' ওয়ালেট ব্যালেন্স থেকে কাটা হবে। নিশ্চিত?')) return;
    var b = document.getElementById('ax-buy'); b.disabled = true; b.textContent = '⏳ প্রসেস হচ্ছে...';
    window.sbPost({ action: 'buyProduct', product_id: id }).then(function (d) {
      if (d.result === 'success') {
        if (d.new_balance !== undefined) { window.aru9xUser.balance = d.new_balance; localStorage.setItem('aru9x_user', JSON.stringify(window.aru9xUser)); var bl = document.getElementById('aru9x-balance'); if (bl) bl.textContent = d.new_balance; }
        window.aru9xToast('✅ সফল! Project ID: ' + d.pid);
        b.disabled = false; b.textContent = '⬇️ ডাউনলোড করুন'; b.onclick = function () { window.location.href = d.url; };
        window.location.href = d.url;
      } else if (d.result === 'low_balance') { b.disabled = false; b.textContent = '🛒 এখনই কিনুন'; window.aru9xToast('❌ ব্যালেন্স কম। রিচার্জ করুন।'); axClose(); window.aru9xOpenSidebar(); setTimeout(window.aru9xOpenDeposit, 300); }
      else { b.disabled = false; b.textContent = '🛒 এখনই কিনুন'; window.aru9xToast('❌ ' + (d.msg || 'সমস্যা হয়েছে')); }
    }).catch(function () { b.disabled = false; b.textContent = '🛒 এখনই কিনুন'; window.aru9xToast('⚠️ সংযোগ সমস্যা'); });
  };
  function route() {
    var m = /^\/file\/(\d+)/.exec(location.pathname);
    if (m && loaded) window.axOpen(parseInt(m[1], 10), true); else if (!m) { var el = document.getElementById('ax-page'); if (el) { el.classList.remove('on'); document.body.style.overflow = ''; } }
  }
  window.addEventListener('popstate', route);
  window.aru9xBuy = function (id) { window.axOpen(id); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', load); else load();
})();
