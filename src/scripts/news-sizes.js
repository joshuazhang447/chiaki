function rowsOf(count) {
  const sizes = [];
  for (let row = 0; sizes.length < count; row++) {
    const left = count - sizes.length;
    if (left === 2) sizes.push('half', 'half');
    else if (left === 1 || row % 3 === 2) sizes.push('wide');
    else sizes.push('third', 'third', 'third');
  }
  return sizes;
}

function markOdd(sizes) {
  let run = 0;
  return sizes.map((size, i) => {
    run = size === 'third' ? run + 1 : 0;
    return run % 2 && sizes[i + 1] !== 'third' ? 'third-odd' : size;
  });
}

export function sizesFor(years) {
  const top = years.slice(0, 3).map((_, i) => (i ? 'half' : 'lead'));
  if (top.length === 2) top[1] = 'wide';
  const later = years.slice(3);
  const groups = [...new Set(later)].map((year) => later.filter((other) => other === year).length);
  return [...top, ...groups.flatMap((count) => markOdd(rowsOf(count)))];
}
