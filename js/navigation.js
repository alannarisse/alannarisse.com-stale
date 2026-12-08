(() => {
  const nav = document.getElementById('myTopnav');
  const button = nav?.querySelector('.nav-toggle');
  if (!button) return;
  nav.classList.add('nav-ready');
  function close(returnFocus = false) {
    button.setAttribute('aria-expanded', 'false');
    nav.classList.remove('menu-open');
    if (returnFocus) button.focus({ preventScroll: true });
  }
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('menu-open', open);
  });
  nav.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('menu-open')) close(true);
  });
  nav.querySelector('.nav-links').addEventListener('click', event => {
    if (event.target.closest('a')) close(true);
  });
  document.addEventListener('click', event => {
    if (!nav.contains(event.target)) close();
  });
  const wide = window.matchMedia('(min-width: 1101px)');
  wide.addEventListener('change', () => {
    const hiddenFocus = nav.querySelector('.nav-links').contains(document.activeElement);
    close(!wide.matches && hiddenFocus);
  });
})();
