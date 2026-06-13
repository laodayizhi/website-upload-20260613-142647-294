(function () {
  function qs(selector, root) {
    return (root || document).querySelector(selector);
  }

  function qsa(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[char];
    });
  }

  function setupMenu() {
    var button = qs('[data-menu-toggle]');
    var nav = qs('[data-mobile-nav]');
    if (!button || !nav) {
      return;
    }
    button.addEventListener('click', function () {
      nav.classList.toggle('open');
    });
  }

  function setupHero() {
    var carousel = qs('[data-hero-carousel]');
    if (!carousel) {
      return;
    }
    var slides = qsa('[data-hero-slide]', carousel);
    var dots = qsa('[data-slide-to]', carousel);
    var prev = qs('[data-slide-prev]', carousel);
    var next = qs('[data-slide-next]', carousel);
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5600);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-slide-to')) || 0);
        start();
      });
    });

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }

    carousel.addEventListener('mouseenter', stop);
    carousel.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function setupFilters() {
    qsa('[data-filter-panel]').forEach(function (panel) {
      var input = qs('[data-page-filter]', panel);
      var grid = qs('[data-filter-grid]');
      var chips = qsa('[data-filter]', panel);
      if (!grid) {
        return;
      }
      var currentFilter = '';

      function apply() {
        var query = input ? input.value.trim().toLowerCase() : '';
        qsa('[data-search]', grid).forEach(function (item) {
          var text = (item.getAttribute('data-search') || '').toLowerCase();
          var passQuery = !query || text.indexOf(query) !== -1;
          var passFilter = !currentFilter || text.indexOf(currentFilter.toLowerCase()) !== -1;
          item.classList.toggle('is-hidden', !(passQuery && passFilter));
        });
      }

      if (input) {
        input.addEventListener('input', apply);
      }

      chips.forEach(function (chip) {
        chip.addEventListener('click', function () {
          chips.forEach(function (button) {
            button.classList.remove('active');
          });
          chip.classList.add('active');
          currentFilter = chip.getAttribute('data-filter') || '';
          apply();
        });
      });
    });
  }

  function getSearchQuery() {
    var params = new URLSearchParams(window.location.search);
    return params.get('q') || '';
  }

  function renderSearchCard(movie) {
    return '<article class="movie-card" data-search="' + escapeHtml(movie.searchText) + '">' +
      '<a href="./' + escapeHtml(movie.file) + '" class="movie-card-link" aria-label="' + escapeHtml(movie.title) + '">' +
      '<span class="cover-wrap">' +
      '<img src="' + escapeHtml(movie.image) + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">' +
      '<span class="cover-badge">' + escapeHtml(movie.type) + '</span>' +
      '</span>' +
      '<span class="movie-card-body">' +
      '<strong>' + escapeHtml(movie.title) + '</strong>' +
      '<span class="movie-meta">' + escapeHtml(movie.region) + ' · ' + escapeHtml(movie.yearText) + '</span>' +
      '<span class="movie-desc">' + escapeHtml(movie.oneLine) + '</span>' +
      '</span>' +
      '</a>' +
      '</article>';
  }

  function setupSearchPage() {
    var results = qs('[data-search-results]');
    var title = qs('[data-search-title]');
    var input = qs('[data-search-input]');
    var data = window.MOVIE_SEARCH_INDEX || [];
    if (!results || !data.length) {
      return;
    }
    var query = getSearchQuery().trim();
    if (input) {
      input.value = query;
    }
    if (!query) {
      return;
    }
    var lower = query.toLowerCase();
    var matched = data.filter(function (movie) {
      return String(movie.searchText || '').toLowerCase().indexOf(lower) !== -1;
    }).slice(0, 120);
    if (title) {
      title.textContent = '“' + query + '” 的搜索结果';
    }
    results.innerHTML = matched.length ? matched.map(renderSearchCard).join('') : '<p class="empty-result">没有找到匹配内容。</p>';
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        existing.addEventListener('load', resolve);
        existing.addEventListener('error', reject);
        return;
      }
      var script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function setupPlayers() {
    qsa('[data-player]').forEach(function (frame) {
      var video = qs('video', frame);
      var button = qs('[data-play-button]', frame);
      if (!video) {
        return;
      }
      var source = video.getAttribute('data-src');
      var started = false;

      function playNative() {
        video.src = source;
        return video.play();
      }

      function playWithHls() {
        var hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(function () {});
        });
      }

      function startPlayback() {
        if (started || !source) {
          if (video.paused) {
            video.play().catch(function () {});
          }
          return;
        }
        started = true;
        if (button) {
          button.classList.add('hidden');
        }
        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          playNative().catch(function () {});
          return;
        }
        if (window.Hls && window.Hls.isSupported()) {
          playWithHls();
          return;
        }
        loadScript('https://cdn.jsdelivr.net/npm/hls.js@latest').then(function () {
          if (window.Hls && window.Hls.isSupported()) {
            playWithHls();
          } else {
            playNative().catch(function () {});
          }
        }).catch(function () {
          playNative().catch(function () {});
        });
      }

      if (button) {
        button.addEventListener('click', startPlayback);
      }
      video.addEventListener('click', function () {
        if (!started) {
          startPlayback();
        }
      });
      video.addEventListener('play', function () {
        if (button) {
          button.classList.add('hidden');
        }
      });
    });

    qsa('[data-play-jump]').forEach(function (link) {
      link.addEventListener('click', function () {
        var player = qs('[data-player]');
        var button = qs('[data-play-button]', player);
        if (button) {
          button.click();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMenu();
    setupHero();
    setupFilters();
    setupSearchPage();
    setupPlayers();
  });
})();
