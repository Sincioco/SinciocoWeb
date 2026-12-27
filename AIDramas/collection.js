// The static page and its YouTube links also work without scripting.
(() => {
  'use strict';
  const tabs = [...document.querySelectorAll('.collections a')];
  const format = document.querySelector('.collection-format');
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

  function selectTab() {
    stop();
    const active = tabs.find(tab => tab.hash === location.hash) || tabs[0];
    for (const tab of tabs) {
      const selected = tab === active;
      tab.setAttribute('aria-selected', selected);
      tab.tabIndex = selected ? 0 : -1;
      document.querySelector(tab.hash).hidden = !selected;
    }
    format.textContent = active === tabs[0] ? 'English · Vertical' : 'English & Tagalog';
  }

  function activate(tab) {
    if (location.hash !== tab.hash) history.pushState(null, '', tab.hash);
    selectTab();
    tab.focus({ preventScroll: true });
  }

  document.querySelector('.collections').setAttribute('role', 'tablist');
  for (const tab of tabs) {
    const panel = document.querySelector(tab.hash);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    panel.setAttribute('role', 'tabpanel');
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate(tab);
    });
    tab.addEventListener('keydown', event => {
      const keys = { ArrowLeft: -1, ArrowRight: 1, Home: 0, End: 0, ' ': 0 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
        : (tabs.indexOf(tab) + keys[event.key] + tabs.length) % tabs.length;
      activate(tabs[index]);
    });
  }
  window.addEventListener('hashchange', selectTab);
  selectTab();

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
      const poster = player.previousElementSibling;
      stop();
      poster.focus({ preventScroll: true });
    }
  });
  window.addEventListener('pagehide', stop);
})();
