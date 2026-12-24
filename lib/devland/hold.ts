// The button of the dangerous requests of devland.3d.

/** How long the button is held, in seconds. */
export const HOLD = 0.9;
/** A second press only confirms after this long, so a double click is not a yes. */
const APART = 500;
/**
 * "Hold to run", as in the app: the yes only counts after the whole time. For who cannot hold a button down, letting go
 * arms it and another press confirms. Going out of the button, by pointer or by focus, cancels it all.
 */
export function holdable(button: HTMLElement, { progress, armed, done }: { progress: (k: number) => void; armed: (on: boolean) => void; done: () => void }) {
  let from = 0, last = 0, held = 0, raf = 0, ready = 0;
  const arm = (on: boolean) => {
    if (on === !!ready) return;
    ready = on ? performance.now() : 0;
    armed(on);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    from = 0;
  };
  const cancel = () => {
    if (from) {
      stop();
      progress(0);
    }
    arm(false);
  };
  const finish = () => {
    stop();
    ready = 0;
    done();
  };
  const step = (now: number) => {
    held += Math.min(250, Math.max(0, now - last)); // a page that was hidden does not count as holding
    last = now;
    const k = Math.min(1, held / (HOLD * 1000));
    progress(k);
    if (k === 1) finish();
    else raf = requestAnimationFrame(step);
  };
  const press = () => {
    if (from) return;
    from = last = performance.now();
    held = 0;
    raf = requestAnimationFrame(step);
  };
  const confirm = (at: number) => {
    if (!ready) arm(true);
    else if (at - ready > APART) finish();
  };
  const release = () => {
    if (!from) return;
    const at = from;
    stop();
    progress(0);
    confirm(at);
  };
  const down = (e: PointerEvent) => {
    if (e.button || !e.isPrimary) return;
    button.focus({ preventScroll: true }); // not every browser does it, and the blur is what cancels
    button.setPointerCapture(e.pointerId);
    press();
  };
  const move = (e: PointerEvent) => {
    if (!from || !e.isPrimary) return;
    const box = button.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) cancel();
  };
  const up = (e: PointerEvent) => e.isPrimary && release();
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    if (e.type === "keyup") release();
    else if (!e.repeat) press();
  };
  // a screen reader sends a click with nothing pressed before it
  const click = (e: MouseEvent) => e.detail === 0 && !from && confirm(performance.now());
  const menu = (e: Event) => e.preventDefault(); // a long touch must not open one
  const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: cancel, keydown: key, keyup: key, blur: cancel, click, contextmenu: menu };
  for (const [name, f] of Object.entries(on)) button.addEventListener(name, f as EventListener);
  return () => {
    stop();
    for (const [name, f] of Object.entries(on)) button.removeEventListener(name, f as EventListener);
  };
}
