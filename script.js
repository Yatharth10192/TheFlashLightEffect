// flashlight script: mouse + touch + keyboard + UI control
(() => {
  const flashlight = document.getElementById('flashlight');
  const radiusRange = document.getElementById('radiusRange');
  const toggleBtn = document.getElementById('toggleBtn');

  // state
  let enabled = true;
  let lastX = window.innerWidth / 2;
  let lastY = window.innerHeight / 2;

  // set initial CSS vars
  function setFlashVars(x, y, r) {
    // x,y can be px or percent; use px for accurate placement
    flashlight.style.setProperty('--x', `${x}px`);
    flashlight.style.setProperty('--y', `${y}px`);
    if (typeof r !== 'undefined') flashlight.style.setProperty('--flash-radius', `${r}px`);
  }

  // move handler (mouse/pointer)
  function onPointerMove(e) {
    // pointerevents also include touch when unified; but handle touch separately if needed
    let x = e.clientX;
    let y = e.clientY;
    lastX = x; lastY = y;
    if (!enabled) return;
    setFlashVars(x, y);
  }

  // touchmove (support multi-touch: use first touch)
  function onTouchMove(e) {
    if (e.touches && e.touches[0]) {
      const t = e.touches[0];
      lastX = t.clientX; lastY = t.clientY;
      if (!enabled) return;
      setFlashVars(t.clientX, t.clientY);
    }
  }

  // when leaving the window, gently move spotlight center off-screen/bottom
  function onLeaveWindow() {
    // small fade by moving center off viewport (makes the overlay look static)
    setFlashVars(window.innerWidth + 200, window.innerHeight + 200);
  }

  // toggle on/off
  function setEnabled(val) {
    enabled = !!val;
    toggleBtn.textContent = enabled ? 'Disable' : 'Enable';
    toggleBtn.setAttribute('aria-pressed', (!enabled).toString());
    // when disabled, cover screen with full dark (move center out)
    if (!enabled) {
      onLeaveWindow();
    } else {
      setFlashVars(lastX, lastY);
    }
  }

  // keyboard shortcuts: space toggles; arrow keys move flashlight
  function onKey(e) {
    if (e.code === 'Space') {
      e.preventDefault();
      setEnabled(!enabled);
    } else if (['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code)) {
      // move center with arrows for keyboard users
      const step = e.shiftKey ? 30 : 10;
      if (e.code === 'ArrowLeft') lastX = Math.max(0, lastX - step);
      if (e.code === 'ArrowRight') lastX = Math.min(window.innerWidth, lastX + step);
      if (e.code === 'ArrowUp') lastY = Math.max(0, lastY - step);
      if (e.code === 'ArrowDown') lastY = Math.min(window.innerHeight, lastY + step);
      if (enabled) setFlashVars(lastX, lastY);
    }
  }

  // UI bindings
  radiusRange.addEventListener('input', (e) => {
    const val = Number(e.target.value || 140);
    flashlight.style.setProperty('--flash-radius', `${val}px`);
    // adjust soft falloff proportionally
    flashlight.style.setProperty('--flash-soft', `${Math.round(val * 1.7)}px`);
  });

  toggleBtn.addEventListener('click', () => setEnabled(!enabled));

  // events
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  window.addEventListener('mouseleave', onLeaveWindow);
  window.addEventListener('blur', onLeaveWindow);
  window.addEventListener('keydown', onKey);

  // set initial values and sync UI
  const initialRadius = Number(radiusRange.value || 140);
  flashlight.style.setProperty('--flash-radius', `${initialRadius}px`);
  flashlight.style.setProperty('--flash-soft', `${Math.round(initialRadius * 1.7)}px`);
  setFlashVars(lastX, lastY);

  // small resize handler so spotlight variables remain correct
  window.addEventListener('resize', () => {
    lastX = Math.min(lastX, window.innerWidth);
    lastY = Math.min(lastY, window.innerHeight);
    if (enabled) setFlashVars(lastX, lastY);
  });

  // accessibility: if JS disabled, ensure content remains readable (we don't change DOM)
  // End of IIFE
})();
