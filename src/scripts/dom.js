export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

export const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);

let toastTimer;

export function toast(text) {
  $('.toast.up')?.remove();
  const note = document.createElement('div');
  note.className = 'toast up';
  note.setAttribute('role', 'status');
  note.textContent = text;
  document.body.append(note);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => note.remove(), 5000);
}
