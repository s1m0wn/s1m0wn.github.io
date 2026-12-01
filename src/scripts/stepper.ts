// The engine behind the step-by-step components.
// Each component builds one GSAP timeline with one label per step. "Next" and
// "Back" move the playhead between labels, so every step can run in reverse
// and the reader can interrupt a step halfway.

import { gsap } from 'gsap';

export type BuildStep = (tl: gsap.core.Timeline, step: number, at: number) => void;

export function mountStepper(
  host: HTMLElement,
  total: number,
  build: BuildStep,
  onStep?: (step: number) => void,
) {
  const texts = Array.from(host.querySelectorAll<HTMLElement>('[data-step-texts] > li'));
  const prev = host.querySelector<HTMLButtonElement>('[data-step-prev]');
  const next = host.querySelector<HTMLButtonElement>('[data-step-next]');
  const reset = host.querySelector<HTMLButtonElement>('[data-step-reset]');
  const count = host.querySelector<HTMLElement>('[data-step-count]');
  const live = host.querySelector<HTMLElement>('[data-step-texts]');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 0.24 } });
  tl.addLabel('s0', 0);
  for (let s = 1; s < total; s++) {
    const at = tl.duration();
    build(tl, s, at);
    // A step with no animation still needs some time on the timeline.
    if (tl.duration() - at < 0.05) tl.to({}, { duration: 0.05 }, at);
    tl.addLabel(`s${s}`, tl.duration());
  }

  let current = 0;
  let travel: gsap.core.Tween | null = null;

  const paint = () => {
    host.dataset.step = String(current);
    texts.forEach((li, i) => (li.hidden = i !== current));
    if (count) count.textContent = `Step ${current + 1} of ${total}`;
    prev?.setAttribute('aria-disabled', String(current === 0));
    next?.setAttribute('aria-disabled', String(current === total - 1));
    if (reset) reset.hidden = current === 0;
    onStep?.(current);
  };

  const go = (target: number) => {
    const to = Math.max(0, Math.min(total - 1, target));
    if (to === current) return;
    const back = to < current;
    current = to;
    travel?.kill();
    if (reduced.matches) {
      // Reduced motion: jump between the frames and do not animate between them.
      tl.seek(`s${to}`, false);
    } else {
      const distance = Math.abs(tl.labels[`s${to}`] - tl.time());
      travel = tl.tweenTo(`s${to}`, {
        duration: Math.min(distance, 1.2) * (back ? 0.5 : 1),
        ease: 'none',
      });
    }
    paint();
  };

  prev?.addEventListener('click', () => go(current - 1));
  next?.addEventListener('click', () => go(current + 1));
  reset?.addEventListener('click', () => {
    go(0);
    next?.focus();
  });

  host.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(current + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(current - 1);
    }
  });

  live?.setAttribute('aria-live', 'polite');
  host.dataset.ready = '';
  paint();

  return { go, timeline: tl };
}
