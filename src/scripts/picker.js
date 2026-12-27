import { $, $$ } from './dom.js';

const TYPING_PAUSE = 700;

export function createPicker(root, onpick) {
  const button = $('button', root);
  const list = $('ul', root);
  const options = $$('li', list);
  let typed = '';
  let timer = 0;

  const open = () => !list.hidden;
  const usable = () => options.filter((option) => !option.hidden);
  const nameOf = (option) => $('span', option).textContent;
  const selected = () => options.find((option) => option.getAttribute('aria-selected') === 'true');

  function toggle(show) {
    list.hidden = !show;
    button.setAttribute('aria-expanded', String(show));
    if (show) (selected() ?? usable()[0]).focus();
  }

  function select(value) {
    options.forEach((option) =>
      option.setAttribute('aria-selected', String(option.dataset.value === value)),
    );
    const name = nameOf(selected());
    $('span', button).textContent = name;
    button.setAttribute('aria-label', `${root.dataset.label}: ${name}`);
  }

  function pick(option) {
    if (option.getAttribute('aria-disabled') === 'true') return;
    const link = $('a', option);
    if (link) return link.click();
    select(option.dataset.value);
    toggle(false);
    button.focus();
    onpick?.(option.dataset.value);
  }

  function jump(letter) {
    clearTimeout(timer);
    timer = setTimeout(() => (typed = ''), TYPING_PAUSE);
    typed += letter.toLowerCase();
    usable()
      .find((option) => nameOf(option).toLowerCase().startsWith(typed))
      ?.focus();
  }

  button.addEventListener('click', () => toggle(!open()));
  button.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    toggle(true);
  });
  list.addEventListener('click', (event) => {
    if (event.target.closest('a')) return toggle(false);
    const option = event.target.closest('li');
    if (option) pick(option);
  });
  list.addEventListener('keydown', (event) => {
    const all = usable();
    const at = all.indexOf(document.activeElement);
    const moves = {
      ArrowDown: Math.min(at + 1, all.length - 1),
      ArrowUp: Math.max(at - 1, 0),
      Home: 0,
      End: all.length - 1,
    };
    if (event.key in moves) all[moves[event.key]].focus();
    else if (event.key === 'Enter' || event.key === ' ') pick(all[at]);
    else if (event.key === 'Escape') {
      toggle(false);
      button.focus();
    } else if (event.key === 'Tab') return toggle(false);
    else if (event.key.length === 1) jump(event.key);
    else return;
    event.preventDefault();
    event.stopPropagation();
  });
  document.addEventListener('pointerdown', (event) => {
    if (open() && !root.contains(event.target)) toggle(false);
  });

  return {
    root,
    select,
    get value() {
      return selected().dataset.value;
    },
    showGroup(group) {
      options.forEach((option) => (option.hidden = option.dataset.group !== group));
      select(usable()[0].dataset.value);
    },
  };
}
