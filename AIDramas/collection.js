// The static page and its YouTube links also work without scripting.
(() => {
  'use strict';
  // Keep links shared before the collections were separated working.
  if (document.getElementById('original-stories')) {
    function openBibleStories() {
      if (location.hash === '#bible-stories' || new URLSearchParams(location.search).get('share') === 'let-them-come') {
        location.replace('../BibleStories/');
      }
    }
    openBibleStories();
    window.addEventListener('hashchange', openBibleStories);
  }

  // Use the same navigation in both layouts. Older browsers keep the full header.
  const menu = document.getElementById('site-menu');
  if (menu && 'popover' in menu) {
    const toggle = document.querySelector('.nav-toggle');
    const phone = matchMedia('(max-width:700px), (max-width:960px) and (max-height:530px)');
    function syncMenu() {
      menu.toggleAttribute('popover', phone.matches);
      toggle.hidden = !phone.matches;
    }
    menu.addEventListener('beforetoggle', event => {
      if (event.newState === 'open') {
        menu.style.setProperty('--menu-top', toggle.getBoundingClientRect().bottom + 6 + 'px');
      }
    });
    menu.addEventListener('click', event => {
      if (menu.matches(':popover-open') && event.target.closest('a')) menu.hidePopover();
    });
    phone.addEventListener('change', syncMenu);
    syncMenu();
  }

  // The header and controls can wrap as the viewport or text size changes.
  const grid = document.querySelector('.shorts');
  if (grid && 'ResizeObserver' in window) {
    const measure = () => grid.style.setProperty('--grid-top', grid.offsetTop + 'px');
    const observer = new ResizeObserver(measure);
    observer.observe(document.querySelector('.site-header'));
    observer.observe(document.querySelector('.board-head'));
    measure();
  }

  let player;
  let hoverTimer;

  function stop() {
    clearTimeout(hoverTimer);
    if (player) {
      visibility.unobserve(player);
      player.previousElementSibling.hidden = false;
      player.remove();
      player = null;
    }
  }

  // Load just one player, on demand. A click or tap keeps it open with controls.
  if (!/^https?:$/.test(location.protocol)) return;
  const hover = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === player && !entry.isIntersecting && !document.fullscreenElement) stop();
    }
  });

  function play(poster, preview) {
    stop();
    const id = new URL(poster.href).searchParams.get('v') || poster.pathname.split('/').pop();
    player = document.createElement('iframe');
    player.title = poster.querySelector('img').alt;
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.src = 'https://www.youtube-nocookie.com/embed/' + id +
      '?autoplay=1&playsinline=1&rel=0&mute=' + (preview ? '1' : '0');
    player.dataset.preview = String(preview);
    const keyboard = poster.matches(':focus-visible');
    poster.hidden = true;
    poster.after(player);
    visibility.observe(player);
    if (!preview && keyboard) player.focus({ preventScroll: true });
    if (!preview && poster.closest('.short') &&
        getComputedStyle(document.querySelector('.site-header')).position === 'static') {
      const box = player.getBoundingClientRect();
      // Center the player, keeping its bottom controls visible on shorter phones.
      const space = innerHeight - box.height;
      window.scrollBy({ top:box.top - Math.min(space, space / 2), behavior:'instant' });
    }
  }

  for (const screen of document.querySelectorAll('.screen')) {
    const poster = screen.querySelector('.poster');
    screen.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' || !hover.matches || player) return;
      hoverTimer = setTimeout(() => {
        const box = screen.getBoundingClientRect();
        const visible = Math.min(innerHeight, box.bottom) - Math.max(0, box.top);
        if (visible > box.height / 2) play(poster, true);
      }, 180);
    });
    screen.addEventListener('pointerleave', () => {
      clearTimeout(hoverTimer);
      if (player?.parentElement === screen && player.dataset.preview === 'true'
          && document.activeElement !== player && !document.fullscreenElement) stop();
    });
    poster.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      play(poster, false);
    });
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && player) {
      if (menu?.hasAttribute('popover') && menu.matches(':popover-open')) return;
      const poster = player.previousElementSibling;
      stop();
      poster.focus({ preventScroll: true });
    }
  });
  window.addEventListener('pagehide', stop);
})();
