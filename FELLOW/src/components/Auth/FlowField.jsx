import { useEffect } from 'react';

// Living flow field behind the login card. Lines never reset when the card changes height
// (the canvas only ever grows) and they swirl around the pointer.
export function useFlowField(stageRef, canvasRef) {
  useEffect(() => {
    const stage = stageRef.current, cv = canvasRef.current;
    if (!stage || !cv) return;
    const ctx = cv.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, D = 1, T = 0, raf = 0, dead = false, px = -999, py = -999;
    const P = [], N = 1100;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const spawn = (p) => {
      p.x = rnd(0, W); p.y = rnd(0, H); p.px = p.x; p.py = p.y;
      p.life = rnd(120, 420); p.s = rnd(.6, 1.7); p.o = Math.random() < 0.14;
      return p;
    };
    const size = () => {
      D = Math.min(window.devicePixelRatio || 1, 2);
      const nw = Math.max(W, stage.clientWidth), nh = Math.max(H, stage.clientHeight);
      if (nw === W && nh === H && P.length) return;
      let snap = null;
      if (W && H) { snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); }
      W = nw; H = nh;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#121214'; ctx.fillRect(0, 0, cv.width, cv.height);
      if (snap) ctx.drawImage(snap, 0, 0);
      ctx.setTransform(D, 0, 0, D, 0, 0);
      if (!P.length) for (let i = 0; i < N; i++) P.push(spawn({}));
    };
    size();
    const ro = window.ResizeObserver ? new ResizeObserver(size) : null;
    if (ro) ro.observe(stage);
    const move = (e) => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; };
    const leave = () => { px = -999; py = -999; };
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerdown', move);
    stage.addEventListener('pointerleave', leave);

    const field = (x, y, t) =>
      (Math.sin(x * .0016 + t * .25) + Math.cos(y * .0019 - t * .18) + Math.sin((x + y) * .0011 + t * .12) + Math.cos((x - y) * .0013 - t * .09)) * 1.6;

    const frame = () => {
      if (dead || stage.classList.contains('fa-exiting')) return;
      T += 0.016;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = 'rgba(18,18,20,0.085)';
      ctx.fillRect(0, 0, W, H);
      ctx.lineCap = 'round';
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        let a = field(p.x, p.y, T), sp = 1.1 * p.s, hot = 0;
        const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
        if (d2 < 32000) { const d = Math.sqrt(d2), k = 1 - d / 180; a += k * 2.4; sp += k * 3.2; hot = k; }
        p.px = p.x; p.py = p.y;
        p.x += Math.cos(a) * sp; p.y += Math.sin(a) * sp;
        p.life--;
        if (p.life <= 0 || p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20) { spawn(p); continue; }
        ctx.strokeStyle = p.o ? 'rgba(232,121,58,' + (.55 + hot * .35) + ')' : 'rgba(' + (hot > .35 ? '215,215,222,' : '175,175,182,') + (.2 + hot * .5) + ')';
        ctx.lineWidth = p.o ? 1.5 : 1;
        ctx.beginPath(); ctx.moveTo(p.px, p.py); ctx.lineTo(p.x, p.y); ctx.stroke();
      }
      if (px > 0) {
        const g = ctx.createRadialGradient(px, py, 0, px, py, 110);
        g.addColorStop(0, 'rgba(200,200,206,.12)'); g.addColorStop(1, 'rgba(200,200,206,0)');
        ctx.fillStyle = g; ctx.fillRect(px - 110, py - 110, 220, 220);
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    };
    frame();
    return () => {
      dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect();
      stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerdown', move); stage.removeEventListener('pointerleave', leave);
    };
  }, [stageRef, canvasRef]);
}
