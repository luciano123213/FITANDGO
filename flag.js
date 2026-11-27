(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const message = 'PRODUCTOS EN LIQUIDACI\u00d3N  -  COMBOS IMPERDIBLES  -  DESCUENTOS POR GYM  -  COMPRAS ONLINE  -  ';
  const paused = () => document.body.classList.contains('ribbons-paused');
  const surfaces = [
    { canvas: document.querySelector('.flag-canvas'), host: document.querySelector('.flag-wrap'), text: true },
    { canvas: document.querySelector('.offers-cloth-canvas'), host: document.querySelector('.offers-ribbon'), text: false }
  ];
  surfaces.forEach(surface => {
    const { canvas, host } = surface;
    const ctx = canvas && canvas.getContext('2d');
    if (!ctx || !host) return;
    const texture = document.createElement('canvas');
    const tx = texture.getContext('2d');
    let width = 0, height = 0, scale = 1, patternWidth = 1, frame = 0, visible = true;
    const cards = surface.text ? [] : [...host.querySelectorAll('.offer-card')];
    function prepare() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width; height = rect.height;
      scale = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      const fontSize = width <= 650 ? 46 : 59;
      tx.font = `800 ${fontSize}px "Barlow Condensed", Impact, sans-serif`;
      patternWidth = Math.ceil(tx.measureText(message).width + 24);
      texture.width = patternWidth * 2; texture.height = 100;
      if (surface.text) {
        const glow = tx.createLinearGradient(0, 0, 0, texture.height);
        glow.addColorStop(0, '#e52b3b');
        glow.addColorStop(.48, '#ee3442');
        glow.addColorStop(1, '#ca172a');
        tx.fillStyle = glow;
      } else {
        tx.fillStyle = '#dc1e30';
      }
      tx.fillRect(0, 0, texture.width, texture.height);
      if (surface.text) {
        // Paint the lettering onto the fabric before bending its strips.
        tx.font = `800 ${fontSize}px "Barlow Condensed", Impact, sans-serif`;
        tx.textBaseline = 'middle';
        tx.fillStyle = '#fff';
        const band = width <= 650 ? 60 : 76;
        tx.save();
        tx.translate(0, 50);
        tx.scale(1, 100 / band);
        tx.fillText(message, 12, 0);
        tx.fillText(message, patternWidth + 12, 0);
        tx.restore();
      }
      draw(0);
    }
    function draw(time) {
      if (!width) return;
      const t = motion.matches || paused() ? 0 : time / 1000;
      const offset = motion.matches || paused() ? 0 : (t * 65) % patternWidth;
      const band = surface.text ? (width <= 650 ? 60 : 76) : (width <= 650 ? 280 : 320);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (let x = 0; x < width; x += 2) {
        const phase = x * .007 - t * 1.3;
        // A taut ribbon moves around its centerline; overlapping, slower folds
        // prevent the edges from following a regular water-like wave.
        const wave = Math.sin(x * .0045 - t * 1) * 5 + Math.sin(x * .009 - t * .56) * 1.5;
        const depth = Math.sin(x * .005 - t * .81 + .8) * 1.4;
        const y = height / 2 - band / 2 + wave - depth / 2;
        ctx.drawImage(texture, (x + offset) % patternWidth, 0, 2, 100, x, y, 2.5, band + depth);
        // Light follows the surface slope, making folds read as depth.
        if (true) {
          const shade = Math.cos(phase - .7) * .75 + Math.cos(phase * 2 + .4) * .25;
          ctx.fillStyle = shade > 0 ? `rgba(255,235,225,${shade * .10})` : `rgba(50,0,8,${-shade * .16})`;
          ctx.fillRect(x, y, 2.5, band + depth);
        }
      }
      // The cards follow the same centerline and slope as the fabric beneath them.
      const canvasLeft = canvas.getBoundingClientRect().left;
      const positions = cards.map(card => {
        const rect = card.getBoundingClientRect();
        return rect.left + rect.width / 2 - canvasLeft;
      });
      cards.forEach((card, index) => {
        const x = positions[index];
        const wave = Math.sin(x * .0045 - t * 1) * 5 + Math.sin(x * .009 - t * .56) * 1.5;
        const depth = Math.sin(x * .005 - t * .81 + .8) * 1.4;
        const slope = Math.cos(x * .0045 - t * 1) * .0225 + Math.cos(x * .009 - t * .56) * .0135 - Math.cos(x * .005 - t * .81 + .8) * .0035;
        card.style.transform = `translateY(${wave - depth / 2}px) rotate(${Math.atan(slope)}rad)`;
      });
    }
    function tick(time) {
      if (!visible || motion.matches || paused() || document.hidden) { frame = 0; return; }
      draw(time); frame = requestAnimationFrame(tick);
    }
    function update() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0; draw(performance.now());
      if (visible && !motion.matches && !paused() && !document.hidden) frame = requestAnimationFrame(tick);
    }
    host.classList.add('has-canvas');
    prepare();
    document.fonts.ready.then(() => { prepare(); update(); });
    window.addEventListener('resize', () => { prepare(); update(); });
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
    window.addEventListener('ribbonmotionchange', update);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; update(); }, { rootMargin: '200px' }).observe(canvas);
    update();
  });
})();
