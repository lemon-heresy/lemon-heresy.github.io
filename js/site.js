// 柠檬邪教 · 浅色改版预览脚本
// 原站梗保留：假计数器/在线人数/关于弹窗。
// 高级层：Chroma.js 推导色板、Paper Shaders 式 canvas 液态柠檬光、
// GSAP+ScrollTrigger 滚动编排（无 CDN 时 IntersectionObserver 兜底）、
// Motion 式弹簧倾斜（WAAPI 弹性回正）。全部尊重 prefers-reduced-motion。
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Chroma.js：以柠檬黄为主色推导整套色板（CDN 缺席时用 CSS 内置同色值）
  if (window.chroma) {
    try {
      var scale = chroma.scale(['#fefaeB', '#fdf4d8', '#fde7a5', '#fdda72', '#ffcf3d', '#f9bf10', '#a07c0d', '#332a0f']).mode('lab');
      var root = document.documentElement.style;
      root.setProperty('--bg', scale(0).hex());
      root.setProperty('--bg2', scale(0.14).hex());
      root.setProperty('--lemon2', scale(0.62).hex());
      root.setProperty('--lemon', scale(0.74).hex());
      root.setProperty('--lemon-deep', chroma('#ffd23f').darken(1.55).hex());
      root.setProperty('--ink', scale(1).hex());
    } catch (e) { /* 色板兜底已在 CSS 中 */ }
  }

  // Paper Shaders 模拟：低分辨率 canvas + 大半径模糊的流动色团 = 液态柠檬光泽
  if (!reduced) {
    var cv = document.createElement('canvas');
    cv.className = 'lemon-shader';
    cv.setAttribute('aria-hidden', 'true');
    document.body.prepend(cv);
    var ctx = cv.getContext('2d');
    var W = 160, H = 100;
    cv.width = W; cv.height = H;
    cv.style.filter = 'blur(28px) saturate(1.15)';
    var blobs = [
      { x: .82, y: .08, r: .55, c: 'rgba(255,207,61,.85)', s: .00021, p: 0 },
      { x: .08, y: .34, r: .48, c: 'rgba(253,218,114,.75)', s: .00016, p: 2.1 },
      { x: .62, y: .88, r: .52, c: 'rgba(255,170,80,.5)', s: .00013, p: 4.2 },
      { x: .3, y: .68, r: .4, c: 'rgba(190,242,150,.42)', s: .00018, p: 1.3 }
    ];
    var running = true;
    document.addEventListener('visibilitychange', function () { running = !document.hidden; });
    (function draw(t) {
      requestAnimationFrame(draw);
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      blobs.forEach(function (b) {
        var x = (b.x + Math.sin(t * b.s + b.p) * .09) * W;
        var y = (b.y + Math.cos(t * b.s * 1.3 + b.p) * .08) * H;
        var g = ctx.createRadialGradient(x, y, 0, x, y, b.r * W);
        g.addColorStop(0, b.c);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      });
    })(0);
  }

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

  // GSAP Skills：电影级滚动入场编排；无 GSAP 时 IO 兜底，内容永不被藏死
  var reveals = document.querySelectorAll('.reveal');
  if (!reduced && window.gsap && window.ScrollTrigger && reveals.length) {
    document.documentElement.classList.add('js-anim');
    gsap.registerPlugin(ScrollTrigger);
    gsap.utils.toArray('.reveal').forEach(function (el, i) {
      gsap.fromTo(el,
        { opacity: 0, y: 34, rotateX: 4, transformPerspective: 900 },
        {
          opacity: 1, y: 0, rotateX: 0, duration: .95, ease: 'power3.out',
          delay: (i % 4) * .07,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });
    gsap.from('.hero h1', { opacity: 0, y: 44, scale: .96, duration: 1.15, ease: 'expo.out' });
    gsap.from('.emoji-row span', { opacity: 0, y: 18, stagger: .07, duration: .7, ease: 'back.out(2.2)', delay: .25 });
  } else if (!reduced && 'IntersectionObserver' in window) {
    reveals.forEach(function (el) {
      el.style.transition = 'opacity .7s ease,transform .7s cubic-bezier(.22,1,.36,1)';
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.opacity = '1';
          e.target.style.transform = 'none';
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  // Motion 式弹簧：游戏瓷砖跟随指针轻倾，离开时 WAAPI 弹性回正（桌面端）
  if (!reduced && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.querySelectorAll('.game').forEach(function (card) {
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        var rx = ((e.clientY - r.top) / r.height - .5) * -5;
        var ry = ((e.clientX - r.left) / r.width - .5) * 6;
        card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-4px)';
      });
      card.addEventListener('pointerleave', function () {
        card.animate([
          { transform: card.style.transform || 'none' },
          { transform: 'perspective(900px) rotateX(1.2deg) rotateY(-1.4deg)' },
          { transform: 'perspective(900px) rotateX(-.6deg) rotateY(.7deg)' },
          { transform: 'none' }
        ], { duration: 650, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        card.style.transform = '';
      });
    });
  }
})();
