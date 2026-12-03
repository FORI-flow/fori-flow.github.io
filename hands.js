(() => {
  const canvas = document.querySelector('.code-hands');
  const context = canvas?.getContext('2d');
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const image = new Image();
  const pointer = { x: -1000, y: -1000 };
  let samples = [];
  let frame = 0;
  let activeUntil = 0;
  let visible = false;
  let width = 0;
  let height = 0;

  function draw(now) {
    frame = 0;
    context.clearRect(0, 0, width, height);
    const unit = width / 200;
    const fieldHeight = width * .345;
    const top = (height - fieldHeight) / 2;
    context.font = '600 ' + Math.max(2.8, unit * 1.02) + 'px monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let unsettled = false;
    samples.forEach((point) => {
      const px = point.x * unit;
      const py = top + point.y * unit;
      const dx = px - pointer.x;
      const dy = py - pointer.y;
      const distance = Math.hypot(dx, dy);
      const force = reduced.matches ? 0 : Math.max(0, 1 - distance / Math.min(95, width * .24));
      const targetX = distance > .1 ? dx / distance * force * 24 : 0;
      const targetY = distance > .1 ? dy / distance * force * 24 : 0;
      point.dx += (targetX - point.dx) * .13;
      point.dy += (targetY - point.dy) * .13;
      if (Math.abs(point.dx - targetX) + Math.abs(point.dy - targetY) > .08) unsettled = true;
      const shimmer = reduced.matches ? 1 : .92 + .08 * Math.sin(point.x * .14 + now * .001);
      context.globalAlpha = Math.min(1, point.alpha * shimmer + force * .3);
      context.fillStyle = point.dark ? '#1b5137' : '#3f7d55';
      context.fillText(point.glyph, px + point.dx, py + point.dy);
    });
    context.globalAlpha = 1;
    if (visible && !document.hidden && !reduced.matches && (now < activeUntil || unsettled)) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  function wake() {
    activeUntil = performance.now() + 1200;
    schedule();
  }

  image.onload = () => {
    const source = document.createElement('canvas');
    source.width = 200;
    source.height = 69;
    const reader = source.getContext('2d', { willReadFrequently: true });
    reader.drawImage(image, 0, 180, 1400, 483, 0, 0, 200, 69);
    const pixels = reader.getImageData(0, 0, 200, 69).data;
    samples = [];
    for (let y = 0; y < 69; y += 1) {
      for (let x = 0; x < 200; x += 1) {
        const i = (y * 200 + x) * 4;
        const [r, g, b] = [pixels[i], pixels[i + 1], pixels[i + 2]];
        if (r - b < 23 || r - g < 8 || r < 50) continue;
        const shade = Math.max(.22, 1 - (r + g + b) / 980);
        samples.push({ x, y, alpha: .48 + shade * .65, dark: r < 155, glyph: ['·', '+', ':', '1', '0'][((x * 7 + y * 13) % 17) % 5], dx: 0, dy: 0 });
      }
    }
    canvas.classList.add('is-ready');
    wake();
  };
  image.onerror = () => canvas.classList.add('unavailable');
  image.src = 'assets/hands-source.jpg';

  new ResizeObserver(([entry]) => {
    width = entry.contentRect.width;
    height = entry.contentRect.height;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    wake();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
    else { cancelAnimationFrame(frame); frame = 0; }
  }).observe(canvas);

  canvas.addEventListener('pointermove', (event) => {
    if (reduced.matches) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left;
    pointer.y = event.clientY - bounds.top;
    wake();
  }, { passive: true });
  function resetPointer() { pointer.x = pointer.y = -1000; wake(); }
  canvas.addEventListener('pointerleave', resetPointer);
  canvas.addEventListener('pointerup', (event) => { if (event.pointerType === 'touch') resetPointer(); });
  canvas.addEventListener('pointercancel', resetPointer);
  reduced.addEventListener('change', resetPointer);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
})();
