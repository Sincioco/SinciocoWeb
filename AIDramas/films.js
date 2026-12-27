// Share the public page URL, even during local preview. Each cut keeps its YouTube URL.
(() => {
  'use strict';
  const page = document.querySelector('link[rel="canonical"]').href;
  const share = document.querySelector('.share');
  const notice = document.querySelector('.notice');
  let hideNotice;
  async function copy(text, message, fallback = 'Copy this link') {
    try {
      await navigator.clipboard.writeText(text);
      clearTimeout(hideNotice);
      notice.textContent = message;
      hideNotice = setTimeout(() => { notice.textContent = ''; }, 2400);
    } catch {
      window.prompt(fallback, text);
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
    button.append(share.querySelector('svg').cloneNode(true));
    button.addEventListener('click', () => copy(link.href, 'YouTube link copied'));
    link.after(button);
  }
  share.addEventListener('click', () => {
    const selected = document.querySelector('.collections [aria-selected="true"]');
    const tab = selected?.hash === location.hash ? location.hash : '';
    copy(page + tab, 'Page link copied');
  });
  share.hidden = false;

  const messenger = document.querySelector('.messenger');
  const story = document.getElementById('let-them-come');
  const video = story?.closest('article').querySelector('.short-links a');
  if (messenger && video) {
    // Keep the video first so Messenger can use its thumbnail.
    const text = 'Watch “' + story.textContent.trim() + '” ' + video.href +
      '  •  See all Bible Stories at ' + page + '#bible-stories';
    messenger.addEventListener('click', () =>
      copy(text, 'Copied! Paste into Messenger.', 'Copy this message and paste it into Messenger'));
    messenger.hidden = false;
  }
})();
