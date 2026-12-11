type ArcEvents = {
  select: (index: number) => void;
  settle: (index: number) => void;
  open: (index: number) => void;
};

export type ProjectArc = { choose: (index: number) => void; destroy: () => void };

export function mountProjectArc(
  stage: HTMLDivElement,
  canvas: HTMLCanvasElement,
  images: ImageBitmap[],
  events: ArcEvents,
): ProjectArc {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D unavailable");
  const context = ctx;
  const count = images.length;
  const wrap = (n: number) => ((n % count) + count) % count;
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let width = 0, height = 0, card = 0, period = 0;
  let widths: number[] = [], centers: number[] = [];
  let position = 0, target = 0, selected = 0;
  let frame = 0, last = 0, wheelTimer = 0;
  let pointer: { id: number; x: number; y: number; start: number; moved: boolean } | null = null;
  let hits: { index: number; left: number; right: number; halfHeight: number }[] = [];

  const center = (i: number) => Math.floor(i / count) * period + centers[wrap(i)];

  function draw() {
    if (!card) return;
    context.clearRect(0, 0, width, height);
    hits = [];
    const base = Math.floor(position);
    const origin = center(base) + (position - base) * (center(base + 1) - center(base));
    const radius = 2.15 * card, camera = 1.85 * card;
    const limit = 1.3 * radius;
    const dprX = canvas.width / width;
    const alignX = (x: number) => Math.round(x * dprX) / dprX;
    const project = (x: number) => {
      const a = x / radius;
      const scale = camera / (camera + radius * (1 - Math.cos(a)));
      return { x: width / 2 + radius * Math.sin(a) * scale, scale };
    };

    // The portrait occupies only its actual strip width, not a landscape panel with empty sides.
    for (let i = base - count; i <= base + count; i++) {
      const n = wrap(i), w = widths[n], start = center(i) - origin - w / 2;
      if (start >= limit || start + w <= -limit) continue;
      const left = project(Math.max(-limit, start)), right = project(Math.min(limit, start + w));
      if (right.x <= 0 || left.x >= width) continue;
      const img = images[n];
      const h = w * img.height / img.width;
      hits.push({ index: i, left: left.x, right: right.x, halfHeight: h * Math.max(left.scale, right.scale) / 2 });
      const slices = Math.ceil(w / 5);
      let previous = left;
      for (let s = 0; s < slices; s++) {
        const x0 = Math.max(-limit, start + w * s / slices);
        const x1 = Math.min(limit, start + w * (s + 1) / slices);
        if (x1 <= x0) continue;
        const next = project(x1);
        if (next.x > previous.x && next.x > 0 && previous.x < width) {
          const sh = h * (previous.scale + next.scale) / 2;
          // Align adjacent slices to the same physical pixel to prevent translucent seams.
          const from = alignX(previous.x), to = alignX(next.x);
          if (to > from) {
            context.drawImage(img, (x0 - start) / w * img.width, 0, (x1 - x0) / w * img.width, img.height,
              from, (height - sh) / 2, to - from, sh);
          }
        }
        previous = next;
      }
    }
    const current = wrap(Math.round(position));
    if (current !== selected) { selected = current; events.select(current); }
  }

  function resize() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    if (!width || !height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    context.imageSmoothingQuality = "high";
    card = Math.min(.59 * width, 1.18 * window.innerHeight, height / .68);
    const gap = .068 * card;
    widths = images.map(img => Math.min(card, card * .68 * img.width / img.height));
    let offset = 0;
    centers = widths.map(w => { const middle = offset + w / 2; offset += w + gap; return middle; });
    period = offset;
    draw();
  }

  function stopFrame() {
    cancelAnimationFrame(frame);
    frame = last = 0;
  }

  function finish() {
    if (!pointer && !wheelTimer && Number.isInteger(target)) {
      position = target = wrap(target);
      events.settle(target);
    }
  }

  function tick(time: number) {
    frame = 0;
    const dt = last ? Math.min(time - last, 60) : 16.7;
    last = time;
    position += (target - position) * (1 - Math.exp(-dt / 100));
    if (Math.abs(target - position) <= .00035) {
      position = target;
      last = 0;
      draw();
      finish();
    } else {
      draw();
      frame = requestAnimationFrame(tick);
    }
  }

  function move(to: number) {
    target = to;
    if (motion.matches || document.hidden) {
      stopFrame();
      position = Math.round(target);
      draw();
      finish();
    } else if (!frame) {
      frame = requestAnimationFrame(tick);
    }
  }

  function clearWheel() {
    window.clearTimeout(wheelTimer);
    wheelTimer = 0;
  }

  function choose(index: number) {
    clearWheel();
    const from = Math.round(target);
    const forward = wrap(index - from);
    move(from + (forward > count / 2 ? forward - count : forward));
  }

  stage.addEventListener("wheel", (e) => {
    if (e.ctrlKey || pointer || !e.cancelable) return;
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
    // Reserve the vertical wheel for page navigation, even after dragging.
    if (!horizontal && !e.shiftKey) return;
    const delta = (horizontal ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? height : 1);
    if (!delta) return;
    e.preventDefault();
    clearWheel();
    wheelTimer = window.setTimeout(() => { wheelTimer = 0; move(Math.round(target)); }, 180);
    move(target + delta / Math.max(280, .48 * width));
  }, { ...options, passive: false });

  stage.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || pointer) return;
    clearWheel();
    stopFrame();
    target = position;
    pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position, moved: false };
    stage.setPointerCapture(e.pointerId);
  }, options);
  stage.addEventListener("pointermove", (e) => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const dx = pointer.x - e.clientX;
    if (!pointer.moved && Math.abs(dx) < 5) return;
    pointer.moved = true;
    move(pointer.start + dx / Math.max(180, .56 * width));
  }, options);
  const release = (e: PointerEvent) => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const tap = e.type === "pointerup" && !pointer.moved && Math.abs(e.clientY - pointer.y) < 6;
    pointer = null;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
    if (tap) {
      const rect = stage.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      const hit = hits.find(item => x >= item.left && x <= item.right && Math.abs(y - height / 2) <= item.halfHeight);
      if (hit) {
        const openCenter = wrap(hit.index) === selected && Math.abs(position - Math.round(position)) < .001;
        move(hit.index);
        if (openCenter) events.open(wrap(hit.index));
        return;
      }
    }
    move(Math.round(target));
  };
  stage.addEventListener("pointerup", release, options);
  stage.addEventListener("pointercancel", release, options);
  stage.addEventListener("lostpointercapture", release, options);
  motion.addEventListener("change", () => { clearWheel(); move(Math.round(target)); }, options);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { clearWheel(); move(Math.round(target)); }
  }, options);
  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  return {
    choose,
    destroy() {
      listeners.abort();
      if (pointer && stage.hasPointerCapture(pointer.id)) stage.releasePointerCapture(pointer.id);
      observer.disconnect();
      clearWheel();
      stopFrame();
      images.forEach(img => img.close());
    },
  };
}
