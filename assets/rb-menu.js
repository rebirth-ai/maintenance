
(() => {
  const header = document.querySelector('.header'), menu = document.querySelector('.rb-mobile-menu');
  if (!header || !menu) return;
  const mobile = matchMedia('(max-width:1024px)'), summary = menu.querySelector('summary');
  const close = () => { menu.open = false; };
  menu.addEventListener('keydown', event => { if (event.key === 'Escape' && menu.open) { close(); summary.focus(); } });
  menu.addEventListener('click', event => { if (event.target.closest('a')) close(); });
  document.addEventListener('pointerdown', event => { if (menu.open && !header.contains(event.target)) close(); }, { passive: true });
  function sync() {
    if (!mobile.matches) close();
    if (header.hasAttribute('data-scroll-nav')) {
      const visible = mobile.matches || scrollY > 80;
      header.hidden = !visible; header.inert = !visible;
    }
  }
  window.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('pageshow', () => { close(); sync(); });
  if (mobile.addEventListener) mobile.addEventListener('change', sync); else mobile.addListener(sync);
  sync();
})();
