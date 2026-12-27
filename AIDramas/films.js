// Share the public page URL, even during local preview. Each cut keeps its YouTube URL.
(() => {
  'use strict';
  const notice = document.querySelector('.notice');
  let hideNotice;
  async function copy(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      clearTimeout(hideNotice);
      notice.textContent = message;
      hideNotice = setTimeout(() => { notice.textContent = ''; }, 2400);
    } catch {
      window.prompt('Copy this link', text);
    }
  }

  for (const link of document.querySelectorAll('.edition, .short-links a')) {
    const heading = link.closest('article')?.querySelector('h2') ?? document.querySelector('h1');
    const title = heading.querySelector('img')?.alt || heading.textContent.trim();
    const edition = link.querySelector('span')?.textContent;
    const label = 'Copy YouTube link for ' + title + (edition ? ' · ' + edition : '');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'copy';
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M9.5 14.5a5 5 0 0 0 7.1 0l4-4a5 5 0 0 0-7.1-7.1l-2.1 2.1M14.5 9.5a5 5 0 0 0-7.1 0l-4 4a5 5 0 0 0 7.1 7.1l2.1-2.1"/></svg>';
    button.addEventListener('click', () => copy(link.href, 'YouTube link copied'));
    link.after(button);
  }

  const share = document.querySelector('.share');
  if (share) {
    const page = document.querySelector('link[rel="canonical"]').href;
    share.addEventListener('click', () => copy(page, 'Story link copied'));
    share.hidden = false;
  }
})();
