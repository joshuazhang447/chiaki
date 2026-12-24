(() => {
  const root = document.documentElement;
  const arrivedBy = performance.getEntriesByType('navigation')[0]?.type;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fromInside = '';
  try {
    fromInside = sessionStorage.getItem('chiaki') || '';
    sessionStorage.removeItem('chiaki');
  } catch {
    fromInside = '';
  }

  const goingBack = () => {
    const activation = window.navigation?.activation;
    return activation?.navigationType === 'traverse' && activation.from
      ? activation.entry.index < activation.from.index
      : arrivedBy === 'back_forward';
  };

  const openAlone = () => {
    if (reducedMotion || !(fromInside || arrivedBy === 'back_forward')) return;
    root.classList.add('enter');
    root.classList.toggle('back', goingBack());
    setTimeout(() => root.classList.remove('enter', 'back'), 700);
  };

  if ('onpagereveal' in window) {
    addEventListener('pagereveal', (event) => {
      if (!event.viewTransition) return openAlone();
      if (goingBack()) {
        root.classList.add('back');
        event.viewTransition.finished.finally(() => root.classList.remove('back'));
      }
    });
  } else {
    openAlone();
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="/"]');
    if (!link) return;
    try {
      sessionStorage.setItem('chiaki', '1');
    } catch {
      return;
    }
  });
})();
