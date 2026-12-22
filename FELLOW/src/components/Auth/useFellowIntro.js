import { useEffect } from 'react';

// Opening animation: the glass "fellow" video plays on a dark cover, then the finished word
// (a transparent still identical to the video's last frame) glides into the logo slot and stays
// there as the logo. The ball beside the w appears afterwards.
// Plays once per browser session; add ?intro=1 to the URL to force it.
export function useFellowIntro({ stageRef, coverRef, videoRef, wordRef, wmRef, baseRef, ballRef, darkRef, bgRef, cardRef, api }) {
  useEffect(() => {
    const st = stageRef.current, sp = coverRef.current, v = videoRef.current, wi = wordRef.current;
    const wm = wmRef.current, base = baseRef.current, ball = ballRef.current;
    if (!st || !sp || !v || !wm || !base) return;
    const timers = [];
    const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); };
    let started = false, landed = false, exiting = false, disposed = false;
    let exitFrame = 0, flight = null;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let seen = false;
    try { seen = sessionStorage.getItem('fellow-intro-seen') === '1' && !/[?&]intro=1/.test(location.search) } catch (e) {}
    const mark = () => { try { sessionStorage.setItem('fellow-intro-seen', '1'); } catch (e) {} };

    const offs = (el) => { let x = 0, y = 0; while (el && el !== st) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return [x, y]; };
    const placeBall = (o, F) => {
      if (!ball) return;
      const H0 = 1.47 * F, Wb = 100, inkRight = o[0] + (1089 - 218) * F / 400;
      ball.style.width = Wb + 'px'; ball.style.height = H0 + 'px';
      ball.style.left = (inkRight + .06 * F - .97 * Wb) + 'px';
      ball.style.top = (o[1] + .02 * F - .72 * H0) + 'px';
    };
    const geom = () => {
      const w = st.clientWidth, h = st.clientHeight, sc = Math.min(w / 1280, h / 720);
      const p0x = (w - 1280 * sc) / 2 + 218 * sc, p0y = (h - 720 * sc) / 2 + 439 * sc;
      const o = offs(base), F = parseFloat(getComputedStyle(wm).fontSize) || 120;
      return { p0x, p0y, o, F, k: F / (400 * sc) };
    };
    const endT = (g) => `translate(${g.o[0] - g.p0x}px,${g.o[1] - g.p0y}px) scale(${g.k})`;
    const onResize = () => {
      if (!landed || !wi || exiting) return;
      const g = geom(); wi.style.transformOrigin = g.p0x + 'px ' + g.p0y + 'px'; wi.style.transform = endT(g); placeBall(g.o, g.F);
    };
    window.addEventListener('resize', onResize);

    // Shared-element handoff: measure the word actually visible on the login screen,
    // then fly that same artwork into the *laid-out* navbar logo. The cropped
    // logo assets correspond to the word in the full-frame splash still.
    const DURATION = 1200;
    const lightLogo = '/fellow/fellow-logo-light.png';
    const darkLogo = '/fellow/fellow-logo.png';
    // Warm both assets before sign-in so there is no blank frame.
    [lightLogo, darkLogo].forEach(src => { const img = new Image(); img.src = src; });

    const loginWordRect = () => {
      if (wi && Number(getComputedStyle(wi).opacity) > 0.05) {
        const r = wi.getBoundingClientRect();
        const fit = Math.min(r.width / 1920, r.height / 1080);
        if (fit > 0) {
          // Crop geometry used when the 560 × 254 navbar artwork was made.
          const w = 1379 * fit;
          return {
            left: r.left + (r.width - 1920 * fit) / 2 + 268 * fit,
            top: r.top + (r.height - 1080 * fit) / 2 + 214 * fit,
            width: w, height: w * 254 / 560
          };
        }
      }
      const r = wm.getBoundingClientRect();
      const w = Math.min(r.width, 300);
      return { left: r.left + (r.width - w) / 2, top: r.top, width: w, height: w * 254 / 560 };
    };

    if (api) api.current.exit = (done) => {
      if (exiting || disposed) return;
      exiting = true;
      // Capture the source before changing any scroll position or CSS.
      let source = loginWordRect();
      const offscreen = source.top < -source.height * .35 || source.top > window.innerHeight - 24 || source.width < 1;
      if (offscreen) {
        const w = Math.min(270, window.innerWidth * .64);
        source = { left: (window.innerWidth - w) / 2, top: 26, width: w, height: w * 254 / 560 };
      }
      st.classList.add('fa-exiting');
      st.setAttribute('aria-busy', 'true');
      if (cardRef.current) cardRef.current.inert = true;
      try { v.pause(); } catch (_) {}
      let finished = false;
      const finish = () => {
        if (finished || disposed) return;
        finished = true;
        done?.();
      };
      const fade = (el, duration, delay = 0) => {
        if (!el) return;
        el.animate([{ opacity: getComputedStyle(el).opacity }, { opacity: 0 }],
          { duration, delay, easing: 'ease-in-out', fill: 'forwards' });
      };
      const revealWithoutFlight = () => {
        fade(st, reduce ? 140 : 380);
        later(finish, reduce ? 170 : 420);
      };
      if (reduce || typeof st.animate !== 'function') {
        if (typeof st.animate === 'function') revealWithoutFlight();
        else finish();
        return;
      }

      const animateToNavbar = (attempt = 0) => {
        if (disposed) return;
        const target = document.getElementById('fellow-logo-slot');
        const tr = target?.getBoundingClientRect();
        // React has mounted the dashboard, but allow layout to settle. The
        // explicit logo aspect ratio also reserves space before the PNG loads.
        if ((!tr || tr.width < 1 || tr.height < 1) && attempt < 10) {
          exitFrame = requestAnimationFrame(() => animateToNavbar(attempt + 1));
          return;
        }
        if (!tr || tr.width < 1 || tr.height < 1) { revealWithoutFlight(); return; }

        flight = document.createElement('div');
        flight.className = 'fa-logo-flight';
        flight.setAttribute('aria-hidden', 'true');
        Object.assign(flight.style, {
          left: source.left + 'px', top: source.top + 'px',
          width: source.width + 'px', height: source.height + 'px'
        });
        const bright = document.createElement('img');
        bright.src = lightLogo;
        bright.alt = '';
        flight.appendChild(bright);
        const night = document.documentElement.getAttribute('data-theme') === 'dark';
        let ink;
        if (!night) {
          ink = document.createElement('img');
          ink.src = darkLogo;
          ink.alt = '';
          ink.style.opacity = '0';
          flight.appendChild(ink);
        }
        st.appendChild(flight);
        // Hide the original layers in the same frame that the flying artwork appears.
        if (wi) wi.style.visibility = 'hidden';
        if (darkRef.current) darkRef.current.style.visibility = 'hidden';
        wm.style.visibility = 'hidden';
        fade(ball, 230);
        fade(sp, 250);
        fade(v, 250);
        if (cardRef.current) {
          const opacity = getComputedStyle(cardRef.current).opacity;
          cardRef.current.animate(
            [{ opacity, transform: getComputedStyle(cardRef.current).transform },
             { opacity: 0, transform: 'translateY(12px) scale(.985)' }],
            { duration: 390, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }
          );
        }
        fade(bgRef.current, 920, 170);
        // Start and finish are measured in viewport coordinates; no guessed
        // static translation or dependency on font loading.
        const move = flight.animate(
          [{ transform: 'translate(0px,0px) scale(1,1)' },
           { transform: `translate(${tr.left - source.left}px,${tr.top - source.top}px) scale(${tr.width / source.width},${tr.height / source.height})` }],
          { duration: DURATION, easing: 'cubic-bezier(.48,0,.12,1)', fill: 'forwards' }
        );
        if (offscreen) flight.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, fill: 'forwards' });
        if (ink) {
          bright.animate([{ opacity: 1 }, { opacity: 1, offset: .28 }, { opacity: 0, offset: .82 }, { opacity: 0 }],
            { duration: DURATION, fill: 'forwards' });
          ink.animate([{ opacity: 0 }, { opacity: 0, offset: .28 }, { opacity: 1, offset: .82 }, { opacity: 1 }],
            { duration: DURATION, fill: 'forwards' });
        }
        move.onfinish = finish;
        // In background tabs the animation event can be throttled; don't trap
        // users behind the login overlay if the browser cancels the motion.
        later(finish, DURATION + 240);
      };
      exitFrame = requestAnimationFrame(() => {
        exitFrame = requestAnimationFrame(() => animateToNavbar());
      });
    };

    const skip = () => {
      if (disposed || exiting || started) return;
      started = true; st.classList.remove('fa-pre'); sp.style.display = 'none'; v.style.display = 'none';
      placeBall(geom().o, geom().F);
      const g = geom();
      if (wi) { wi.style.transformOrigin = g.p0x + 'px ' + g.p0y + 'px'; wi.style.transform = endT(g); wi.style.opacity = '1'; wi.style.filter = 'drop-shadow(0 26px 34px rgba(0,0,0,.55)) drop-shadow(0 6px 8px rgba(0,0,0,.45))'; landed = true; }
      else wm.style.opacity = '1';
      if (ball) ball.style.opacity = '1';
    };
    const land = () => {
      if (started || exiting || disposed) return; started = true; mark();
      const g = geom(); placeBall(g.o, g.F);
      const T = 2200;
      if (!wi) { wm.style.transition = 'opacity .8s ease'; wm.style.opacity = '1'; }
      else {
        wi.style.transformOrigin = g.p0x + 'px ' + g.p0y + 'px';
        wi.style.opacity = '1'; v.style.visibility = 'hidden';
        wi.style.filter = 'drop-shadow(0 26px 34px rgba(0,0,0,.55)) drop-shadow(0 6px 8px rgba(0,0,0,.45))';
        const an = wi.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: endT(g) }], { duration: T, easing: 'cubic-bezier(.5,0,.1,1)', fill: 'forwards' });
        an.onfinish = () => { if (exiting || disposed) return; wi.style.transform = endT(geom()); an.cancel(); landed = true; };
      }
      sp.style.transition = 'opacity 1.5s cubic-bezier(.4,0,.2,1)'; sp.style.opacity = '0';
      later(() => st.classList.remove('fa-pre'), 700);
      later(() => { if (ball) ball.style.opacity = '1'; }, T - 200);
      later(() => { sp.style.display = 'none'; v.style.display = 'none'; }, T + 100);
    };

    const onEnd = () => later(land, 40);
    const onErr = () => skip();
    const onTap = () => { if (started || exiting || disposed) return; try { v.pause(); if (v.duration) v.currentTime = Math.max(0, v.duration - 0.05); } catch (e) {} later(land, 120); };
    const cleanup = () => {
      disposed = true;
      timers.forEach(clearTimeout);
      cancelAnimationFrame(exitFrame);
      flight?.remove();
      window.removeEventListener('resize', onResize);
      v.removeEventListener('ended', onEnd);
      v.removeEventListener('error', onErr);
      v.removeEventListener('pointerdown', onTap);
      if (api) delete api.current.exit;
    };
    if (reduce || seen) { skip(); return cleanup; }
    v.addEventListener('ended', onEnd); v.addEventListener('error', onErr); v.addEventListener('pointerdown', onTap);
    v.muted = true;
    const pr = v.play();
    if (pr && pr.catch) pr.catch(() => skip());       // autoplay blocked: go straight to the login
    later(() => { if (!started && v.currentTime < 0.1) skip(); }, 7000);

    return cleanup;
  }, []); // eslint-disable-line
}
