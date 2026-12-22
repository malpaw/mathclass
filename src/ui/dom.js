/**
 * Creates an element. `class`, `data-*`, `aria-*`, `role` and `for` are attributes,
 * `on*` are listeners, `vars` are CSS variables, the rest are properties.
 * Text is always inserted as text, never as HTML.
 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else if (name === 'vars') for (const [k, v] of Object.entries(value)) el.style.setProperty(k, v);
    else if (/^(class|role|for|list|data-.*|aria-.*)$/.test(name)) el.setAttribute(name, value);
    else el[name] = value;
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

/** Restarts a one-off CSS animation. */
export function animate(el, name) {
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
