// Browser input manager: keyboard + optional pointer lock + arrow-key camera fallback + gamepad polling.
// Edge-latches discrete actions until consumeStep() drains them for the fixed-step sim.

export function createInput(targetEl) {
  const held = new Set();
  const latched = {
    jump: false,
    dodge: false,
    light: false,
    heavy: false,
    special: false,
    interact: false,
    grapple: false,
    cunning: false,
    callAlly: false,
    lockToggle: false,
    pause: false,
  };
  let mouseDx = 0;
  let mouseDy = 0;
  let pointerLocked = false;
  let prevPadButtons = [];

  const isTypingTarget = (el) => {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  };

  const onKeyDown = (e) => {
    if (isTypingTarget(e.target)) return;
    const code = e.code;
    const fresh = !held.has(code);
    held.add(code);
    if (fresh) {
      if (code === 'Space') latched.dodge = true;
      else if (code === 'ShiftLeft' || code === 'ShiftRight') latched.jump = true;
      else if (code === 'KeyJ') latched.light = true;
      else if (code === 'KeyK') latched.heavy = true;
      else if (code === 'KeyR') latched.special = true;
      else if (code === 'KeyF') latched.interact = true;
      else if (code === 'KeyG') latched.grapple = true;
      else if (code === 'KeyQ') latched.cunning = true;
      else if (code === 'KeyE') latched.callAlly = true;
      else if (code === 'Tab') {
        e.preventDefault();
        latched.lockToggle = true;
      } else if (code === 'Escape' || code === 'KeyP') {
        latched.pause = true;
      }
    }
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      e.preventDefault();
    }
  };

  const onKeyUp = (e) => {
    held.delete(e.code);
  };

  const onMouseDown = (e) => {
    if (!targetEl) return;
    if (e.target !== targetEl) return;
    if (document.pointerLockElement !== targetEl && targetEl.requestPointerLock) {
      try { targetEl.requestPointerLock(); } catch { /* ignore headless restrictions */ }
    }
    if (e.button === 0) latched.light = true;
    else if (e.button === 1) latched.lockToggle = true;
    else if (e.button === 2) latched.grapple = true;
  };

  const onContextMenu = (e) => {
    if (e.target === targetEl) e.preventDefault();
  };

  const onMouseMove = (e) => {
    if (document.pointerLockElement === targetEl || (e.buttons & 1)) {
      mouseDx += e.movementX || 0;
      mouseDy += e.movementY || 0;
    }
  };

  const onPointerLockChange = () => {
    pointerLocked = document.pointerLockElement === targetEl;
  };

  const onBlur = () => {
    held.clear();
  };

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('mousemove', onMouseMove);
  document.addEventListener('pointerlockchange', onPointerLockChange);
  window.addEventListener('blur', onBlur);

  function pollGamepad(sens = 1.0) {
    const out = {
      moveX: 0, moveZ: 0, camYaw: 0, camPitch: 0,
      jumpHeld: false, sprint: false, grappleHeld: false,
    };
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && Array.from(pads).find((p) => p && p.connected);
    if (!pad) {
      prevPadButtons = [];
      return out;
    }
    const dz = (v) => (Math.abs(v) < 0.16 ? 0 : v);
    out.moveX = dz(pad.axes[0] || 0);
    out.moveZ = dz(pad.axes[1] || 0);
    out.camYaw = -dz(pad.axes[2] || 0) * 0.045 * sens;
    out.camPitch = dz(pad.axes[3] || 0) * 0.03 * sens;

    const btn = (i) => Boolean(pad.buttons[i]?.pressed);
    const edge = (i) => btn(i) && !prevPadButtons[i];

    if (edge(0)) latched.jump = true;
    if (edge(1)) latched.dodge = true;
    if (edge(2)) latched.light = true;
    if (edge(3)) latched.callAlly = true;
    if (edge(4)) latched.interact = true;
    if (edge(5)) latched.heavy = true;
    if (edge(6)) latched.grapple = true;
    if (edge(7)) latched.cunning = true;
    if (edge(9)) latched.pause = true;
    if (edge(11)) latched.lockToggle = true;

    out.jumpHeld = btn(0);
    out.sprint = btn(10) || btn(5);
    out.grappleHeld = btn(6);
    prevPadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    return out;
  }

  return {
    isPointerLocked: () => pointerLocked,
    consumeStep(settings = {}) {
      const sens = settings.mouseSens ?? 1.0;
      const invY = settings.invertY ? -1 : 1;
      const gp = pollGamepad(sens);

      let mx = (held.has('KeyD') ? 1 : 0) - (held.has('KeyA') ? 1 : 0);
      let mz = (held.has('KeyS') ? 1 : 0) - (held.has('KeyW') ? 1 : 0);
      if (Math.hypot(gp.moveX, gp.moveZ) > 0.15) {
        mx = gp.moveX;
        mz = gp.moveZ;
      }

      const keyYaw = ((held.has('ArrowLeft') ? 1 : 0) - (held.has('ArrowRight') ? 1 : 0)) * 0.04;
      const keyPitch = ((held.has('ArrowDown') ? 1 : 0) - (held.has('ArrowUp') ? 1 : 0)) * 0.025 * invY;

      const camYawDelta = -mouseDx * 0.0028 * sens + keyYaw + gp.camYaw;
      const camPitchDelta = mouseDy * 0.0022 * sens * invY + keyPitch + gp.camPitch;
      mouseDx = 0;
      mouseDy = 0;

      const out = {
        moveX: Math.max(-1, Math.min(1, mx)),
        moveZ: Math.max(-1, Math.min(1, mz)),
        camYawDelta,
        camPitchDelta,
        jump: latched.jump,
        jumpHeld: held.has('ShiftLeft') || held.has('ShiftRight') || gp.jumpHeld,
        dodge: latched.dodge,
        light: latched.light,
        heavy: latched.heavy,
        special: latched.special,
        interact: latched.interact,
        grapple: latched.grapple,
        grappleHeld: held.has('KeyG') || gp.grappleHeld,
        cunning: latched.cunning,
        callAlly: latched.callAlly,
        lockToggle: latched.lockToggle,
        pause: latched.pause,
        sprint: held.has('ControlLeft') || held.has('KeyC') || gp.sprint,
      };
      for (const k of Object.keys(latched)) latched[k] = false;
      return out;
    },
    dispose() {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('pointerlockchange', onPointerLockChange);
      window.removeEventListener('blur', onBlur);
    },
  };
}
