// 柠檬邪教 · 重构预览脚本（原站梗保留：假计数器/在线人数/关于弹窗）
(function () {
  var c = document.getElementById('fakeCounter');
  if (c) {
    var n = 114514, t = setInterval(function () {
      n += Math.floor(Math.random() * 3);
      c.textContent = String(n).padStart(6, '0');
      if (n > 114560) clearInterval(t);
    }, 900);
    c.textContent = String(n).padStart(6, '0');
  }
  var on = document.getElementById('onlineCount');
  if (on) setInterval(function () { on.textContent = 1 + Math.floor(Math.random() * 2); }, 5000);

  var dlg = document.getElementById('aboutDlg');
  var btn = document.getElementById('aboutBtn');
  if (dlg && btn) {
    btn.addEventListener('click', function () { dlg.classList.add('open'); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.hasAttribute('data-close')) dlg.classList.remove('open');
    });
  }

  // 卡片滚动入场
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
