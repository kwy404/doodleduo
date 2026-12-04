// Custom form controls for the settings: a select only combobox with a listbox (the WAI-ARIA
// pattern) for the microphone, camera and speaker, a slider, and arrow keys for radio groups.
// The markup lives in index.html; this module holds the behavior. No native select, range or
// radio input is used, so the controls look the same in every browser.

const SOURCES = { mic: 'micId', cam: 'camId', out: 'outId' };

/**
 * @param {object} S the reactive store: dd (the open list), ddIndex, devices, micId, camId, outId, sensitivity
 * @param {(key: string) => string} t translations
 * @param {{ pick: (kind: string, id: string) => void, sensitivity: (value: number) => void }} act
 */
export function createControls(S, t, act) {
  let typed = '';
  let typedTimer = 0;

  const options = (kind) => [{ id: '', label: t('devices.default') }, ...S.devices[kind]];
  const selectedIndex = (kind) => Math.max(0, options(kind).findIndex((o) => o.id === S[SOURCES[kind]]));

  const label = (kind) => (options(kind)[selectedIndex(kind)] || options(kind)[0]).label;

  function open(kind, index = selectedIndex(kind)) {
    S.dd = kind;
    S.ddIndex = index;
    queueMicrotask(() => document.getElementById(`${kind}-opt-${S.ddIndex}`)?.scrollIntoView({ block: 'nearest' }));
  }

  function close() {
    S.dd = '';
  }

  function toggle(kind) {
    if (S.dd === kind) close();
    else open(kind);
  }

  function pick(kind, index) {
    const o = options(kind)[index];
    close();
    if (o) act.pick(kind, o.id);
    document.getElementById(`${kind}-select`)?.focus();
  }

  function move(kind, index) {
    const n = options(kind).length;
    S.ddIndex = Math.max(0, Math.min(n - 1, index));
    document.getElementById(`${kind}-opt-${S.ddIndex}`)?.scrollIntoView({ block: 'nearest' });
  }

  function key(e, kind) {
    const isOpen = S.dd === kind;
    const n = options(kind).length;
    const k = e.key;
    if (k === 'Escape') {
      if (isOpen) {
        e.preventDefault();
        e.stopPropagation();
        close();
      }
      return;
    }
    if (k === 'Tab') {
      if (isOpen) close();
      return;
    }
    if (k === 'ArrowDown' || k === 'ArrowUp') {
      e.preventDefault();
      if (!isOpen) open(kind);
      else move(kind, S.ddIndex + (k === 'ArrowDown' ? 1 : -1));
    } else if (k === 'Home' || k === 'End') {
      e.preventDefault();
      if (!isOpen) open(kind);
      move(kind, k === 'Home' ? 0 : n - 1);
    } else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      if (isOpen) pick(kind, S.ddIndex);
      else open(kind);
    } else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      typed += k.toLowerCase();
      clearTimeout(typedTimer);
      typedTimer = setTimeout(() => (typed = ''), 600);
      const list = options(kind);
      const from = isOpen ? S.ddIndex + (typed.length === 1 ? 1 : 0) : 0;
      const hit = [...list.slice(from), ...list.slice(0, from)].find((o) => o.label.toLowerCase().startsWith(typed));
      if (hit) {
        if (!isOpen) open(kind, list.indexOf(hit));
        else move(kind, list.indexOf(hit));
      }
    }
  }

  // A click anywhere else closes the open list.
  document.addEventListener('pointerdown', (e) => {
    if (S.dd && !e.target.closest?.('.dd')) close();
  });

  // Radio groups made of buttons: the arrow keys move the choice, like native radios.
  function radioKey(e) {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    const edge = e.key === 'Home' ? 0 : e.key === 'End' ? -1 : null;
    if (!step && edge === null) return;
    const items = [...e.currentTarget.querySelectorAll('[role="radio"]:not([hidden])')];
    const at = items.indexOf(e.target.closest('[role="radio"]'));
    if (at < 0) return;
    e.preventDefault();
    const next = edge !== null ? (edge === 0 ? 0 : items.length - 1) : (at + step + items.length) % items.length;
    items[next].focus();
    items[next].click();
  }

  // Slider: arrows, Page Up and Down, Home and End, and the pointer with capture.
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  function sliderKey(e) {
    const small = e.shiftKey ? 10 : 1;
    const to = {
      ArrowRight: S.sensitivity + small,
      ArrowUp: S.sensitivity + small,
      ArrowLeft: S.sensitivity - small,
      ArrowDown: S.sensitivity - small,
      PageUp: S.sensitivity + 10,
      PageDown: S.sensitivity - 10,
      Home: 0,
      End: 100,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    act.sensitivity(clamp(to));
  }
  function sliderFrom(e, el) {
    const r = el.getBoundingClientRect();
    act.sensitivity(clamp(((e.clientX - r.left) / r.width) * 100));
  }
  function sliderDown(e) {
    const el = e.currentTarget;
    el.focus();
    el.setPointerCapture?.(e.pointerId);
    sliderFrom(e, el);
    const move = (ev) => sliderFrom(ev, el);
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  return { ddOptions: options, ddLabel: label, ddToggle: toggle, ddKey: key, ddPick: pick, ddClose: close, radioKey, sliderKey, sliderDown };
}
