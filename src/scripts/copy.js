import { RESEARCH } from '../data/site.ts';
import { $, $$ } from './dom.js';

const SHOWN_FOR = 2200;
const textOf = (element) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

const FROM = `From Chiaki, a One Among Us project. ${RESEARCH}.`;

function cite(item, i) {
  const title = $('.ttl', item);
  const archived = $('.arch', item);
  const parts = [`${textOf(title)}.`, `${textOf($('.pub', item))}.`, title.href];
  if (archived) parts.push(`Archived copy: ${archived.href}`);
  return `[${item.value || i + 1}] ${parts.join(' ')}`;
}

function citeWithUse(item) {
  const entries = $$('.use a', item).map(textOf).join(', ');
  return `${cite(item)} Used ${entries ? `in ${entries}` : 'for the whole country'}.`;
}

function entryAsText(button) {
  const { title, text } = button.closest('[data-title]').dataset;
  const sources = $$('.srcs li', button.closest('[data-title]')).map(cite);
  return `${title}\n${text}\n\nSources\n${sources.join('\n')}\n\n${FROM}`;
}

function listAsText() {
  const list = $('.sl');
  return `${list.dataset.title}\n\n${$$('li', list).map(citeWithUse).join('\n')}\n\n${FROM}`;
}

const TEXTS = {
  all: listAsText,
  source: (button) => cite(button.closest('li')),
};

async function putOnClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.cssText = 'position:fixed;opacity:0';
    document.body.append(area);
    area.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      copied = false;
    }
    area.remove();
    return copied;
  }
}

document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]');
  if (!button) return;
  const label = $('span', button);
  button.dataset.label ??= label.textContent;
  const textFor = TEXTS[button.dataset.copy] ?? entryAsText;
  const copied = await putOnClipboard(textFor(button));
  label.textContent = copied ? 'Copied' : 'Could not copy';
  clearTimeout(button.timer);
  button.timer = setTimeout(() => (label.textContent = button.dataset.label), SHOWN_FOR);
});
