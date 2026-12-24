import { $$ } from './dom.js';
import { sizesFor } from './news-sizes.js';

const TOP = 3;
const stories = $$('#stories > article');
const headings = $$('#stories > [data-from]');
const kinds = $$('#sift button');

function show(kind) {
  const shown = stories.filter((story) => !kind || story.dataset.k === kind);
  const sizes = sizesFor(shown.map((story) => story.dataset.year));
  stories.forEach((story) => (story.hidden = !shown.includes(story)));
  shown.forEach((story, i) => (story.dataset.size = sizes[i]));
  headings.forEach((heading) => {
    const first = shown.slice(TOP).find((story) => story.dataset.year === heading.dataset.from);
    heading.hidden = !first;
    first?.before(heading);
  });
  kinds.forEach((button) => button.setAttribute('aria-pressed', String(button.value === kind)));
}

kinds.forEach((button) => button.addEventListener('click', () => show(button.value)));
