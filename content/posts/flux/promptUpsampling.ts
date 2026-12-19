const duration = 9_000;
const progress = (time: number, start: number, length: number) =>
  Math.max(0, Math.min(1, (time - start) / length));

// Keep the untyped suffix in the layout so words never jump between lines.
function typewriter(line: HTMLElement) {
  let length = 0;
  const parts = Array.from(line.children, child => {
    const text = child.textContent ?? '';
    const start = length;
    length += text.length;
    return { span: child as HTMLElement, ink: child.firstElementChild!, text, start };
  });
  let previous = -1;
  return (fraction: number) => {
    const count = Math.floor(fraction * length);
    if (count === previous) return;
    previous = count;
    for (const { span, ink, text, start } of parts) {
      const position = Math.max(0, count - start);
      ink.textContent = text.slice(0, position);
      span.dataset.tail = text.slice(position);
      ink.classList.toggle('typing', count >= start && position < text.length && count > 0);
    }
  };
}

export function animatePrompt(figure: HTMLElement) {
  const scene = figure.querySelector<HTMLElement>('.scene')!;
  const prompt = typewriter(scene.querySelector<HTMLElement>('.original .line')!);
  const append = typewriter(scene.querySelector<HTMLElement>('.original .metadata')!);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let visible = false;
  let frame = 0;
  let previous = 0;

  function draw() {
    const time = reduced.matches ? 3000 : elapsed;
    prompt(progress(time, 0, 760));
    append(progress(time, 900, 850));
    const opacity = 1 - progress(time, duration - 260, 260);
    scene.style.setProperty('--input-opacity', String(opacity));
    scene.style.setProperty('--output-opacity', String(progress(time, 2100, 240) * opacity));
  }

  function tick(now: number) {
    if (previous) elapsed = (elapsed + now - previous) % duration;
    previous = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    draw();
    if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .3;
    sync();
  }, { threshold: .3 });
  observer.observe(scene);
  reduced.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('pagehide', event => {
    if (event.persisted) return;
    cancelAnimationFrame(frame);
    observer.disconnect();
    reduced.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
  });
  sync();
}
