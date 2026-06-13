import { H as Hls } from './hls.js';

function setupMobileMenu() {
  const toggle = document.querySelector('.js-mobile-toggle');
  const menu = document.querySelector('.js-mobile-menu');

  if (!toggle || !menu) {
    return;
  }

  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

function setupHeroCarousel() {
  const hero = document.querySelector('[data-hero]');

  if (!hero) {
    return;
  }

  const slides = Array.from(hero.querySelectorAll('[data-hero-slide]'));
  const dots = Array.from(hero.querySelectorAll('[data-hero-dot]'));
  const nextButton = hero.querySelector('[data-hero-next]');
  const prevButton = hero.querySelector('[data-hero-prev]');
  let activeIndex = 0;
  let timer = null;

  const showSlide = (index) => {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle('is-active', slideIndex === activeIndex);
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle('is-active', dotIndex === activeIndex);
    });
  };

  const startTimer = () => {
    stopTimer();
    timer = window.setInterval(() => showSlide(activeIndex + 1), 5200);
  };

  const stopTimer = () => {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  };

  nextButton?.addEventListener('click', () => {
    showSlide(activeIndex + 1);
    startTimer();
  });

  prevButton?.addEventListener('click', () => {
    showSlide(activeIndex - 1);
    startTimer();
  });

  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      showSlide(Number(dot.dataset.heroDot || 0));
      startTimer();
    });
  });

  hero.addEventListener('mouseenter', stopTimer);
  hero.addEventListener('mouseleave', startTimer);
  startTimer();
}

function setupCatalogFilters() {
  const catalog = document.querySelector('.js-catalog');
  const tools = document.querySelector('[data-catalog-tools]');

  if (!catalog || !tools) {
    return;
  }

  const cards = Array.from(catalog.querySelectorAll('.js-movie-card'));
  const searchInput = tools.querySelector('.js-catalog-search');
  const regionSelect = tools.querySelector('.js-catalog-region');
  const yearSelect = tools.querySelector('.js-catalog-year');
  const resetButton = tools.querySelector('.js-catalog-reset');
  const countNode = tools.querySelector('.js-result-count');
  const emptyState = document.querySelector('.js-empty-state');
  const params = new URLSearchParams(window.location.search);
  const initialQuery = params.get('q') || '';

  if (searchInput && initialQuery) {
    searchInput.value = initialQuery;
  }

  const getHaystack = (card) => [
    card.dataset.title,
    card.dataset.region,
    card.dataset.type,
    card.dataset.year,
    card.dataset.genre,
    card.dataset.tags,
    card.textContent,
  ].join(' ').toLowerCase();

  const applyFilters = () => {
    const query = (searchInput?.value || '').trim().toLowerCase();
    const region = regionSelect?.value || '';
    const year = yearSelect?.value || '';
    let visibleCount = 0;

    cards.forEach((card) => {
      const matchesQuery = !query || getHaystack(card).includes(query);
      const matchesRegion = !region || card.dataset.region === region;
      const matchesYear = !year || card.dataset.year === year;
      const shouldShow = matchesQuery && matchesRegion && matchesYear;

      card.hidden = !shouldShow;

      if (shouldShow) {
        visibleCount += 1;
      }
    });

    if (countNode) {
      countNode.textContent = String(visibleCount);
    }

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  searchInput?.addEventListener('input', applyFilters);
  regionSelect?.addEventListener('change', applyFilters);
  yearSelect?.addEventListener('change', applyFilters);
  resetButton?.addEventListener('click', () => {
    if (searchInput) {
      searchInput.value = '';
    }
    if (regionSelect) {
      regionSelect.value = '';
    }
    if (yearSelect) {
      yearSelect.value = '';
    }
    applyFilters();
  });

  applyFilters();
}

function setupHeaderSearch() {
  const forms = Array.from(document.querySelectorAll('.js-header-search'));
  const catalogSearch = document.querySelector('.js-catalog-search');

  forms.forEach((form) => {
    form.addEventListener('submit', (event) => {
      const input = form.querySelector('input[name="q"]');
      const query = (input?.value || '').trim();

      if (!query) {
        event.preventDefault();
        input?.focus();
        return;
      }

      if (catalogSearch) {
        event.preventDefault();
        catalogSearch.value = query;
        catalogSearch.dispatchEvent(new Event('input', { bubbles: true }));
        document.querySelector('[data-catalog-tools]')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

function attachNativeHls(video, source) {
  video.src = source;
  video.load();
}

function attachHlsJs(video, source, statusNode) {
  const hls = new Hls({
    enableWorker: true,
    lowLatencyMode: true,
  });

  hls.loadSource(source);
  hls.attachMedia(video);
  video._hlsInstance = hls;

  hls.on(Hls.Events.ERROR, (_event, data) => {
    if (data?.fatal && statusNode) {
      statusNode.textContent = '播放源加载失败，请稍后重试。';
    }
  });
}

function setupPlayers() {
  const players = Array.from(document.querySelectorAll('.js-player'));

  players.forEach((player) => {
    const video = player.querySelector('.js-hls-video');
    const trigger = player.querySelector('.js-player-trigger');
    const statusNode = player.querySelector('.js-player-status');
    const source = player.dataset.source;

    if (!video || !trigger || !source) {
      return;
    }

    const startPlayback = async () => {
      if (!video.dataset.loaded) {
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          attachNativeHls(video, source);
        } else if (Hls.isSupported()) {
          attachHlsJs(video, source, statusNode);
        } else if (statusNode) {
          statusNode.textContent = '当前浏览器不支持 HLS 播放。';
          return;
        }

        video.dataset.loaded = 'true';
        video.controls = true;
      }

      trigger.classList.add('is-hidden');

      if (statusNode) {
        statusNode.textContent = '正在加载高清播放源...';
      }

      try {
        await video.play();
        if (statusNode) {
          statusNode.textContent = '正在播放';
        }
      } catch (_error) {
        if (statusNode) {
          statusNode.textContent = '浏览器已阻止自动播放，请再次点击视频播放。';
        }
      }
    };

    trigger.addEventListener('click', startPlayback);
    video.addEventListener('click', () => {
      if (!video.dataset.loaded) {
        startPlayback();
      }
    });
  });
}

setupMobileMenu();
setupHeroCarousel();
setupCatalogFilters();
setupHeaderSearch();
setupPlayers();
