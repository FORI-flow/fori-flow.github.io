(() => {
  const canvas = document.querySelector('.code-hands');
  const context = canvas?.getContext('2d', { alpha: true });
  if (!context) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let overlay = false;
  let scrolling=Boolean(window.foriMotion?.scrolling);
  const pointer = { x: -1000, y: -1000 };
  const columns = new Float32Array(200);
  let birdPoints = [];
  const smooth = value => {const t = Math.max(0, Math.min(1, value)); return t * t * (3 - 2 * t);};
  let samples = [], frame = 0, visible = false, width = 0, height = 0;
  let lastPaint = -100, started = 0, elapsed = 0;

  function draw(now) {
    frame = 0;
    if (!visible || document.hidden || overlay || scrolling) return;
    // The artwork runs at 30 fps; navigation and scrolling retain the display refresh rate.
    if (!reduced.matches && now - lastPaint < 32) { schedule(); return; }
    elapsed += Math.min(60, Math.max(0, now - lastPaint));
    lastPaint = now;
    if (!started) started = elapsed;
    const time = reduced.matches ? 5000 : elapsed - started;
    const unit = width / 200;
    const top = (height - width * .345) / 2;
    const intro = Math.min(1, time / 1500);
    const assemble = reduced.matches ? 0 : (1 - intro) ** 3;
    const breath = reduced.matches ? 0 : Math.sin(time * .0009) * 2.8;
    const cycle = time % 14000;
    const morph = reduced.matches ? 0 : smooth((cycle - 6200) / 1400) * (1 - smooth((cycle - 11200) / 1500));
    const phase = morph > .98 ? 'bird' : morph < .02 ? 'hands' : 'morph';
    if (canvas.dataset.phase !== phase) canvas.dataset.phase = phase;
    const flap = Math.sin(time * .005) * 7 * morph;
    const scan = (time * .025) % 260 - 30;
    for (let x = 0; x < 200; x++) columns[x] = reduced.matches ? 0 : Math.sin(x * .055 + time * .0014) * 1.8;
    context.clearRect(0, 0, width, height);
    context.font = '600 ' + Math.max(2.8, unit * 1.04) + 'px monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    for (let index = 0; index < samples.length; index++) {
      const point = samples[index];
      const px = point.x * unit;
      const py = top + point.y * unit;
      const dx = px - pointer.x, dy = py - pointer.y;
      const distance = Math.hypot(dx, dy);
      const force = reduced.matches ? 0 : Math.max(0, 1 - distance / Math.min(95, width * .24));
      const targetX = distance > .1 ? dx / distance * force * 36 : 0;
      const targetY = distance > .1 ? dy / distance * force * 36 : 0;
      point.dx += (targetX - point.dx) * .19;
      point.dy += (targetY - point.dy) * .19;
      const beam = Math.max(0, 1 - Math.abs(point.x - scan) / 14);
      const handDrift = (point.x < 94 ? 1 : -1) * breath;
      context.globalAlpha = Math.min(1, point.alpha * (.82 + beam * .45) + force * .35) * Math.min(1, intro * 3);
      context.fillStyle = beam > .55 || force > .2 ? '#deffe7' : point.dark ? '#80bd94' : '#59a579';
      const bird = birdPoints[index % birdPoints.length];
      const birdX = (bird.x + Math.sin(time * .0008) * 5) * unit;
      const wingLift = Math.max(0, Math.abs(bird.x - 104) / 100) * flap;
      const birdY = top + (bird.y + wingLift) * unit;
      const x = px * (1 - morph) + birdX * morph + point.dx + handDrift + point.scatterX * assemble * unit;
      const y = (py + columns[point.x] * unit) * (1 - morph) + birdY * morph + point.dy + point.scatterY * assemble * unit;
      const glyph = beam > .6 && !reduced.matches ? ['+', '0', ':', '1'][Math.floor(time / 160 + point.x) % 4] : point.glyph;
      context.fillText(glyph, x, y);
    }
    context.globalAlpha = 1;
    // A small light travels between the fingertips, echoing the passing scan.
    if (!reduced.matches && intro === 1 && morph < .1) {
      const x = width * .485 + Math.sin(time * .0009) * unit * 3;
      const y = top + width * .152;
      const radius = 7 + (Math.sin(time * .002) + 1) * 4;
      const glow = context.createRadialGradient(x, y, 0, x, y, radius);
      glow.addColorStop(0, '#ddffe6b0'); glow.addColorStop(1, '#75e39a00');
      context.fillStyle = glow; context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
    if (!reduced.matches) schedule();
  }
  function schedule() { if (!frame && visible && !document.hidden && !overlay && !scrolling) frame = requestAnimationFrame(draw); }
  function wake() { lastPaint = performance.now() - 34; schedule(); }

  fetch('assets/hands-points.bin').then(response=>{if(!response.ok)throw Error('Artwork unavailable');return response.arrayBuffer();}).then(data=>{
    const header=new DataView(data);if(header.getUint32(0,true)!==0x54504846)throw Error('Invalid artwork');
    const count=header.getUint32(4,true),bytes=new Uint8Array(data,8);
    for(let i=0;i<count;i++){
      const x=bytes[i*4],y=bytes[i*4+1];
      samples.push({x,y,alpha:bytes[i*4+2]/255,dark:Boolean(bytes[i*4+3]),glyph:['·','+',':','1','0'][((x*7+y*13)%17)%5],dx:0,dy:0,scatterX:Math.sin(x*13+y*7)*90,scatterY:Math.cos(x*3+y*17)*60});
    }
    const source=document.createElement('canvas');source.width=200;source.height=69;
    const reader=source.getContext('2d',{willReadFrequently:true});
    reader.clearRect(0, 0, 200, 69);
    reader.fillStyle = '#fff';
    // An original bird silhouette; the same glyphs morph into its wings.
    reader.beginPath();
    reader.moveTo(98, 36);
    reader.bezierCurveTo(73, 21, 40, 4, 8, 3);
    reader.bezierCurveTo(25, 16, 44, 26, 68, 34);
    reader.lineTo(47, 31); reader.bezierCurveTo(61, 40, 75, 43, 91, 42);
    reader.lineTo(61, 64); reader.lineTo(83, 60); reader.lineTo(105, 43);
    reader.bezierCurveTo(114, 43, 123, 38, 129, 34);
    reader.bezierCurveTo(134, 33, 138, 31, 145, 30);
    reader.lineTo(133, 27); reader.bezierCurveTo(130, 23, 124, 25, 119, 29);
    reader.bezierCurveTo(141, 13, 165, 7, 193, 5);
    reader.bezierCurveTo(173, 21, 155, 32, 127, 37);
    reader.closePath(); reader.fill();
    const mask = reader.getImageData(0, 0, 200, 69).data;
    const silhouette = [];
    for (let y=0;y<69;y++) for (let x=0;x<200;x++) if (mask[(y*200+x)*4+3]>100) silhouette.push({x,y});
    birdPoints = samples.map((_, index) => silhouette[(index * 7919) % silhouette.length]);
    canvas.classList.add('is-ready'); wake();
  }).catch(()=>canvas.classList.add('unavailable'));
  new ResizeObserver(([entry]) => {
    if(width===entry.contentRect.width&&height===entry.contentRect.height)return;
    width = entry.contentRect.width; height = entry.contentRect.height;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = width * ratio; canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0); wake();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake(); else { cancelAnimationFrame(frame); frame = 0; }
  }).observe(canvas);
  canvas.addEventListener('pointermove', (event) => {
    if (reduced.matches) return;
    const bounds = canvas.getBoundingClientRect();
    pointer.x = event.clientX - bounds.left; pointer.y = event.clientY - bounds.top;
  }, { passive: true });
  function resetPointer() { pointer.x = pointer.y = -1000; wake(); }
  canvas.addEventListener('pointerleave', resetPointer);
  canvas.addEventListener('pointerup', (event) => { if (event.pointerType === 'touch') resetPointer(); });
  canvas.addEventListener('pointercancel', resetPointer);
  reduced.addEventListener('change', resetPointer);
  document.addEventListener('fori:scroll',event=>{scrolling=event.detail;if(scrolling){cancelAnimationFrame(frame);frame=0;}else wake();});
  document.addEventListener('fori:overlay', event => { overlay = event.detail; if (overlay) {cancelAnimationFrame(frame);frame=0;} else wake(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else wake(); });
})();
