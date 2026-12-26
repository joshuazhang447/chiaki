import { $, $$ } from './dom.js';
import { t } from './words.js';

const SHOWN_FOR = 2200;
const textOf = (element) => (element?.textContent ?? '').replace(/\s+/g, ' ').trim();

const FROM = t('words.copy.from', { research: t('words.research') });

function cite(item, i) {
  const title = $('.ttl', item);
  const archived = $('.arch', item);
  const parts = [`${textOf(title)}.`, `${textOf($('.pub', item))}.`, title.href];
  if (archived) parts.push(t('words.copy.archived', { address: archived.href }));
  return `[${item.value || i + 1}] ${parts.join(' ')}`;
}

function citeWithUse(item) {
  const entries = $$('.use a', item).map(textOf).join(', ');
  const use = entries ? t('words.copy.usedIn', { entries }) : t('words.copy.usedForAll');
  return `${cite(item)} ${use}`;
}

function entryAsText(button) {
  const { title, text } = button.closest('[data-title]').dataset;
  const sources = $$('.srcs li', button.closest('[data-title]')).map(cite);
  return `${title}\n${text}\n\n${t('words.copy.sources')}\n${sources.join('\n')}\n\n${FROM}`;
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
  label.textContent = t(copied ? 'words.copy.done' : 'words.copy.failed');
  clearTimeout(button.timer);
  button.timer = setTimeout(() => (label.textContent = button.dataset.label), SHOWN_FOR);
});
