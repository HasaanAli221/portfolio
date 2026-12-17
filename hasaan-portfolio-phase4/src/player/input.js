// Keyboard (WASD / arrows) plus an on-screen joystick for touch.
export function createInput(stick) {
  const keys = new Set();
  const touch = { x: 0, y: 0 };
  const used = /^(Key[WASD]|Arrow)/;
  addEventListener('keydown', e => {
    if (!used.test(e.code) || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    e.preventDefault();
    keys.add(e.code);
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());

  const knob = stick.firstElementChild;
  let id = null;
  const move = e => {
    if (e.pointerId !== id) return;
    const r = stick.getBoundingClientRect();
    let x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
    const len = Math.max(1, Math.hypot(x, y));
    x /= len; y /= len;
    touch.x = x; touch.y = -y;
    knob.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
  };
  const end = e => {
    if (e.pointerId !== id) return;
    id = null;
    touch.x = touch.y = 0;
    knob.style.transform = '';
  };
  stick.addEventListener('pointerdown', e => { id = e.pointerId; stick.setPointerCapture(id); move(e); });
  stick.addEventListener('pointermove', move);
  stick.addEventListener('pointerup', end);
  stick.addEventListener('pointercancel', end);

  const down = (...c) => c.some(k => keys.has(k)) ? 1 : 0;
  return () => document.querySelector('dialog[open]') ? (keys.clear(), { x: 0, y: 0 }) : ({
    x: down('KeyD', 'ArrowRight') - down('KeyA', 'ArrowLeft') + touch.x,
    y: down('KeyW', 'ArrowUp') - down('KeyS', 'ArrowDown') + touch.y
  });
}
