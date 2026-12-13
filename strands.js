const canvas = document.querySelector('.strands');
const scene = canvas.parentElement;
const pen = canvas.getContext('2d');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (pen) {
  let frame = 0;
  let start = null;
  let phase = 1;
  let steer = 0;
  let target = 0;
  let width = 0;
  let height = 0;

  // Each trace advances along a directional field around the mirror.
  // The seed changes its spacing and taper, like individual lit hairs.
  function drawTrace(index, count, foreground) {
    const seed = index / (count - 1) - .5;
    const tint = index % 7 === 0 ? '255,220,183' : index % 3 === 0 ? '233,140,151' : '194,107,124';
    const alpha = foreground ? .61 : .64;
    const light = .25 + .28 * phase + steer * .06;
    const ink = pen.createLinearGradient(0, height * .66, width, height * .35);
    ink.addColorStop(0, `rgba(${tint},0)`);
    ink.addColorStop(Math.max(.025, light - .23), `rgba(${tint},.08)`);
    ink.addColorStop(light, `rgba(${tint},${alpha})`);
    ink.addColorStop(Math.min(.96, light + .19), `rgba(${tint},${alpha * .56})`);
    ink.addColorStop(1, `rgba(${tint},0)`);

    const first = foreground ? -.12 : -.08;
    let y = foreground ? 1.05 + seed * .16 : .85 + seed * .34;
    pen.beginPath();
    for (let step = 0; step <= 112; step += 1) {
      const x = first + step / 99;
      const wave = x * (foreground ? 6.2 : 5.4);
      const bend = foreground ? -.65 + .63 * Math.cos(wave + .6) : -.63 - .95 * Math.cos(wave);
      const twist = Math.cos(x * 12 - seed * 3 + steer * .18) * seed * .72;
      y += (bend + twist + steer * .14 * Math.sin(wave)) / 99;
      if (step === 0) pen.moveTo(x * width, y * height);
      else pen.lineTo(x * width, y * height);
    }
    pen.lineWidth = index % 11 === 0 ? 1.45 : .76;
    pen.strokeStyle = ink;
    pen.stroke();
  }

  function paint() {
    pen.clearRect(0, 0, width, height);
    for (let strand = 0; strand < 63; strand += 1) drawTrace(strand, 63, false);
    for (let strand = 0; strand < 34; strand += 1) drawTrace(strand, 34, true);
  }

  function animate(time) {
    frame = 0;
    if (start === null) start = time;
    const elapsed = Math.min((time - start) / 1350, 1);
    phase = 1 - (1 - elapsed) ** 2;
    steer += (target - steer) * .13;
    paint();
    if (elapsed < 1 || Math.abs(target - steer) > .006) requestDraw();
  }

  function requestDraw() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function size() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const pixelRatio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    pen.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    paint();
  }

  function updateMotion() {
    cancelAnimationFrame(frame);
    frame = 0;
    steer = target = 0;
    phase = 1;
    paint();
  }

  new ResizeObserver(size).observe(scene);
  motion.addEventListener('change', updateMotion);
  if (!motion.matches) requestDraw();

  scene.addEventListener('pointermove', event => {
    if (motion.matches || event.pointerType === 'touch') return;
    const bounds = scene.getBoundingClientRect();
    target = (event.clientY - bounds.top) / bounds.height - .5;
    requestDraw();
  });
  scene.addEventListener('pointerleave', () => {
    if (motion.matches || !target) return;
    target = 0;
    requestDraw();
  });
}
