(() => {
  'use strict';
  const win = document.getElementById('jiangshan');
  if (!win) return;
  const $ = selector => win.querySelector(selector);
  const frame = $('#jiangshan-frame');
  const feedback = $('#jiangshan-feedback');
  const message = $('#jiangshan-message');
  const retryButton = $('#jiangshan-retry');
  const reloadButton = $('#jiangshan-reload');
  const fullscreenButton = $('#jiangshan-fullscreen');
  const externalLink = $('#jiangshan-external');
  const fallbackLink = $('#jiangshan-fallback-link');
  if (!frame) return;

  const defaultUrl = 'https://deanchen.me/jiangshan-map/';
  let mapUrl;
  try {
    mapUrl = new URL(frame.dataset.src || defaultUrl, location.href);
  } catch {
    mapUrl = new URL(defaultUrl);
  }
  mapUrl.searchParams.delete('embed');
  if (externalLink) externalLink.href = mapUrl.href;
  if (fallbackLink) fallbackLink.href = mapUrl.href;
  mapUrl.searchParams.set('embed', '1');
  const embedUrl = mapUrl.href;
  const LOAD_HINT_DELAY = 8000;
  let mounted = false;
  let slowTimer = 0;

  function clearSlowTimer() {
    if (!slowTimer) return;
    clearTimeout(slowTimer);
    slowTimer = 0;
  }

  function syncFullscreenUI() {
    if (!fullscreenButton) return;
    const active = document.fullscreenElement === win;
    const label = active ? '退出全屏' : '全屏浏览';
    fullscreenButton.title = label;
    fullscreenButton.setAttribute('aria-label', label);
    fullscreenButton.setAttribute('aria-pressed', String(active));
  }

  function loadFrame(force = false) {
    if (mounted && !force && frame.getAttribute('src') === embedUrl) return;
    clearSlowTimer();
    mounted = true;
    win.dataset.loadState = 'loading';
    if (message) message.textContent = '正在展开历史舆图（公元前 500 年 — 1911 年）…';
    if (retryButton) retryButton.hidden = true;
    if (feedback) feedback.hidden = false;
    frame.hidden = false;
    if (force && frame.getAttribute('src') === embedUrl) {
      frame.removeAttribute('src');
    }
    frame.setAttribute('src', embedUrl);
    slowTimer = window.setTimeout(() => {
      slowTimer = 0;
      if (!mounted || win.dataset.loadState !== 'loading') return;
      if (message) message.textContent = '地图资源体积较大，若长时间未响应可重试或在新标签页打开。';
      if (retryButton) retryButton.hidden = false;
    }, LOAD_HINT_DELAY);
  }

  function unloadFrame() {
    clearSlowTimer();
    mounted = false;
    win.dataset.loadState = 'idle';
    frame.hidden = true;
    frame.removeAttribute('src');
    if (message) message.textContent = '正在展开历史舆图（公元前 500 年 — 1911 年）…';
    if (retryButton) retryButton.hidden = true;
    if (feedback) feedback.hidden = false;
  }

  frame.addEventListener('load', () => {
    if (!mounted || !frame.getAttribute('src')) return;
    clearSlowTimer();
    win.dataset.loadState = 'ready';
    if (retryButton) retryButton.hidden = true;
    if (feedback) feedback.hidden = true;
  });

  frame.addEventListener('error', () => {
    if (!mounted) return;
    clearSlowTimer();
    win.dataset.loadState = 'error';
    if (message) message.textContent = '历史舆图加载失败，请检查网络或尝试在新标签页打开。';
    if (retryButton) retryButton.hidden = false;
    if (feedback) feedback.hidden = false;
  });

  reloadButton?.addEventListener('click', () => {
    loadFrame(true);
  });

  retryButton?.addEventListener('click', () => {
    loadFrame(true);
  });

  fullscreenButton?.addEventListener('click', () => {
    if (document.fullscreenElement === win) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      win.requestFullscreen?.().catch(() => {});
    }
  });

  document.addEventListener('fullscreenchange', syncFullscreenUI);

  win.addEventListener('blanktime:window-opened', () => {
    syncFullscreenUI();
    loadFrame(false);
  });

  win.addEventListener('blanktime:window-hidden', event => {
    if (event.detail?.state !== 'closed') return;
    if (document.fullscreenElement === win) {
      document.exitFullscreen?.().catch(() => {});
    }
    unloadFrame();
  });

  syncFullscreenUI();
})();
