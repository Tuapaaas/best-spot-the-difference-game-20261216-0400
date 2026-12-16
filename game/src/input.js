// input.js — mouse and keyboard, translated into game intents. The canvas
// is scaled by CSS, so every pointer event is mapped back into the
// 1240×780 logical space the renderer draws in.

import { VIEW_W, VIEW_H } from "./hud.js";

export function attachInput(canvas, handlers) {
  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const point = toLogical(event);
    handlers.onPointer(point.x, point.y);
  });

  canvas.addEventListener("pointermove", (event) => {
    const point = toLogical(event);
    handlers.onHover(point.x, point.y);
  });

  const held = new Set();
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    held.add(key);
    handlers.onKey(key);
  });
  window.addEventListener("keyup", (event) => {
    held.delete(event.key.toLowerCase());
  });

  // Smooth reticle steering: polled once per frame by the game loop.
  return {
    reticleDirection() {
      let dx = 0, dy = 0;
      if (held.has("arrowleft") || held.has("a")) dx -= 1;
      if (held.has("arrowright") || held.has("d")) dx += 1;
      if (held.has("arrowup") || held.has("w")) dy -= 1;
      if (held.has("arrowdown") || held.has("s")) dy += 1;
      return { dx, dy };
    },
  };
}
