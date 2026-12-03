(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // ---------- Menu trên điện thoại ----------
  var nb = $('#navBtn'), nav = $('#nav');
  if (nb && nav) {
    nb.addEventListener('click', function () { var o = nav.classList.toggle('open'); nb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); nb.setAttribute('aria-expanded', 'false'); }); });
  }

  // ---------- Xem trang mẫu (nhiều ảnh) ----------
  var gal = $('#gal'), list = [], idx = 0, last = null;
  var show = function () {
    var it = list[idx]; $('#galImg').src = it[0]; $('#galImg').alt = it[1]; $('#galCap').textContent = it[1];
    $('#galCt').textContent = list.length > 1 ? (idx + 1) + ' / ' + list.length : '';
    $('[data-galp]', gal).hidden = $('[data-galn]', gal).hidden = list.length < 2;
  };
  var openGal = function (items, from) { list = items; idx = 0; last = from; show(); gal.hidden = false; document.body.style.overflow = 'hidden'; $('[data-galx]', gal).focus(); };
  var closeGal = function () { gal.hidden = true; document.body.style.overflow = ''; if (last) last.focus(); };
  if (gal) {
    $$('[data-gal]').forEach(function (b) { b.addEventListener('click', function () { try { openGal(JSON.parse(b.getAttribute('data-gal')), b); } catch (e) {} }); });
    $$('[data-galfrom]').forEach(function (b) { b.addEventListener('click', function () { var t = $('#' + b.getAttribute('data-galfrom') + ' [data-gal]'); if (t) t.click(); }); });
    $('[data-galx]', gal).addEventListener('click', closeGal);
    $('[data-galp]', gal).addEventListener('click', function () { idx = (idx - 1 + list.length) % list.length; show(); });
    $('[data-galn]', gal).addEventListener('click', function () { idx = (idx + 1) % list.length; show(); });
    gal.addEventListener('click', function (e) { if (e.target === gal) closeGal(); });
    document.addEventListener('keydown', function (e) {
      if (gal.hidden) return;
      if (e.key === 'Escape') closeGal(); else if (e.key === 'ArrowRight') $('[data-galn]', gal).click(); else if (e.key === 'ArrowLeft') $('[data-galp]', gal).click();
    });
    var sx = null;
    gal.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    gal.addEventListener('touchend', function (e) { if (sx === null) return; var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) $(d < 0 ? '[data-galn]' : '[data-galp]', gal).click(); sx = null; });
  }

  // ---------- Từ bảng giá / gợi ý: nhảy tới tài liệu và làm nổi bật ----------
  var goto = function (e) {
    var h = this.getAttribute('href'); if (!h || h.charAt(0) !== '#') return;
    var t = document.getElementById(h.slice(1)); if (!t) return;
    e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (t.classList.contains('prd')) { t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); setTimeout(function () { t.classList.remove('flash'); }, 2400); }
    if (t.tagName === 'DETAILS') t.open = true;
  };
  var bindGoto = function (root) { $$('[data-goto]', root).forEach(function (a) { a.addEventListener('click', goto); }); };
  bindGoto(document);

  // ---------- Chọn theo nhu cầu ----------
  var ITEMS = [['Sách lý thuyết và triết lý', '#sp-1'], ['Bản đồ lộ trình 31 blocks', '#sp-2'], ['Hệ thống giáo cụ số', '#sp-3'], ['Phonics Checklist số', '#sp-4'], ['Bộ giáo án Hands Time (55 hoạt động Montessori)', '#sp-5'], ['Bài giảng điện tử buổi chiều (115 bài giảng – 3 năm)', '#sp-6']];
  var NEED = {
    1: { tag: 'Gợi ý cho bạn', t: 'Gói 1 · READ ME Nền tảng', p: '499.000đ', d: 'Đọc sách để hiểu Phonics theo Montessori, dùng bản đồ để biết trẻ đang ở đâu và học gì tiếp theo. Nâng cấp bất cứ lúc nào, chỉ trả phần chênh.', has: 2, extra: '', k: 'LT' },
    2: { tag: 'Gợi ý cho bạn', t: 'Gói 2 · READ ME Lớp học', p: '1.299.000đ', d: 'Thêm hệ thống giáo cụ số (32 bộ thẻ, trò chơi) đi đúng tiến trình – tải về, in, cắt, ép để dùng trên lớp.', has: 3, extra: '', k: 'DUO' },
    3: { tag: 'Được chọn nhiều nhất', t: 'Gói 3 · READ ME Trọn bộ giáo viên', p: '1.699.000đ', d: 'Đủ 4 tài liệu cho một giáo viên, thêm checklist số để theo dõi tiến độ từng trẻ.', has: 4, extra: 'Quà tặng: 1 buổi online 2 giờ hướng dẫn dùng bộ tài liệu (theo lịch chung)', k: 'COMBO3' },
    4: { tag: 'Dành cho nhà trường', t: 'Gói 4 · READ ME Nhà trường', p: 'Liên hệ báo giá', d: 'Đủ 6 tài liệu, thêm bộ giáo án 55 hoạt động Montessori và 115 bài giảng buổi chiều cho 3 năm, 4 module đào tạo, 3 tháng đồng hành và bản quyền cho mọi giáo viên.', has: 6, extra: '', k: '' }
  };
  var out = $('#needOut');
  var renderNeed = function (n) {
    var r = NEED[n];
    var li = ITEMS.map(function (it, i) { var on = i < r.has; return '<li class="' + (on ? '' : 'off') + '"><span class="' + (on ? 'ok' : 'no') + '">' + (on ? '✓' : '–') + '</span><a href="' + it[1] + '" data-goto>' + it[0] + '</a></li>'; }).join('');
    if (r.extra) li += '<li><span class="ok">✓</span><span>' + r.extra + '</span></li>';
    out.innerHTML = '<div class="tag">' + r.tag + '</div><h3>' + r.t + '</h3><div class="pr">' + r.p + '</div><p style="color:var(--ink2)">' + r.d + '</p><ul>' + li + '</ul>' +
      (r.k ? '<button class="btn btn-red" type="button" data-buy2="' + r.k + '" style="width:100%">Chọn ' + r.t.split(' · ')[0] + '</button>' : '<a class="btn btn-red" href="nha-truong.html" style="width:100%">Xem Gói Nhà trường</a>');
    bindGoto(out);
    var b = $('[data-buy2]', out);
    if (b) b.addEventListener('click', function () { var src = $('[data-buy="' + b.getAttribute('data-buy2') + '"]'); if (src) src.click(); });
  };
  if (out) {
    var tabs = $$('[data-need]');
    tabs.forEach(function (t) { t.addEventListener('click', function () { tabs.forEach(function (x) { x.setAttribute('aria-selected', x === t ? 'true' : 'false'); }); renderNeed(t.getAttribute('data-need')); }); });
    renderNeed(3);
  }
})();
