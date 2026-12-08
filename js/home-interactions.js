(() => {
  // Testimonials only change when requested, so readers control their reading time.
  const quotes = typeof DATA !== 'undefined' ? DATA : [];
  const words = document.querySelector('.words');
  const person = document.querySelector('.person');
  const nextQuote = document.getElementById('next-testimonial');
  const previousQuote = document.getElementById('previous-testimonial');
  let quoteIndex = 0;
  function showQuote() {
    if (!quotes.length || !words || !person) return;
    words.textContent = quotes[quoteIndex].testimonial;
    person.textContent = quotes[quoteIndex].by;
  }
  showQuote();
  if (nextQuote && quotes.length > 1) {
    nextQuote.hidden = false;
    nextQuote.addEventListener('click', () => {
      quoteIndex = (quoteIndex + 1) % quotes.length;
      showQuote();
    });
  }

  if (previousQuote && quotes.length > 1) {
    previousQuote.hidden = false;
    previousQuote.addEventListener('click', () => {
      quoteIndex = (quoteIndex - 1 + quotes.length) % quotes.length;
      showQuote();
    });
  }

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const motionButton = document.getElementById('portal-motion');
  const portal = document.getElementById('tunnel');
  let paused = reducedMotion.matches;
  function updateMotion() {
    if (!portal || !motionButton) return;
    const stopped = paused || reducedMotion.matches;
    portal.classList.toggle('motion-paused', stopped);
    motionButton.hidden = reducedMotion.matches;
    motionButton.setAttribute('aria-pressed', String(stopped));
    motionButton.textContent = stopped ? 'Resume portal animation' : 'Pause portal animation';
  }
  motionButton?.addEventListener('click', () => { paused = !paused; updateMotion(); });
  reducedMotion.addEventListener('change', updateMotion);
  updateMotion();

  const dialog = document.getElementById('art-gallery');
  if (!dialog || !dialog.showModal) return; // Links still open image files without dialog support.
  const image = document.getElementById('gallery-image');
  const caption = document.getElementById('gallery-caption');
  const status = document.getElementById('gallery-status');
  const previous = document.getElementById('gallery-prev');
  const next = document.getElementById('gallery-next');
  const failure = document.getElementById('gallery-error');
  let album = [], index = 0, opener = null;
  function showImage() {
    const link = album[index];
    const alternative = link.dataset.alt || link.querySelector('img')?.alt || link.dataset.title || link.textContent.trim();
    failure.hidden = true;
    image.alt = alternative;
    image.src = link.href;
    caption.textContent = link.dataset.title || alternative;
    status.textContent = `Image ${index + 1} of ${album.length}`;
    // Keep controls focusable at boundaries so navigation never loses focus.
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === album.length - 1));
  }
  image.addEventListener('error', () => { failure.hidden = false; });
  function move(step) {
    const target = index + step;
    if (target >= 0 && target < album.length) { index = target; showImage(); }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-lightbox]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault(); opener = link;
    // Some galleries link to the same image from both a thumbnail and a text caption.
    const unique = new Map();
    document.querySelectorAll('a[data-lightbox]').forEach(item => {
      if (item.dataset.lightbox === link.dataset.lightbox && !unique.has(item.href)) unique.set(item.href, item);
    });
    album = [...unique.values()]; index = album.findIndex(item => item.href === link.href);
    showImage(); dialog.showModal();
  });
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  document.getElementById('gallery-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom)) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Tab') {
      const controls = [...dialog.querySelectorAll('button')].filter(button => !button.disabled && !button.hidden);
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault(); last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault(); first.focus();
      }
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
})();
