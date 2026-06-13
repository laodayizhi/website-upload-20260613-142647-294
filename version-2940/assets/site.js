(function () {
  function initMobileNav() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var nav = document.querySelector('[data-mobile-nav]');

    if (!toggle || !nav) {
      return;
    }

    toggle.addEventListener('click', function () {
      nav.classList.toggle('is-open');
    });
  }

  function initHeroSlider() {
    var slides = Array.prototype.slice.call(document.querySelectorAll('[data-hero-slide]'));
    var dots = Array.prototype.slice.call(document.querySelectorAll('[data-hero-dot]'));

    if (slides.length <= 1) {
      return;
    }

    var index = 0;
    var timer = null;

    function showSlide(nextIndex) {
      index = (nextIndex + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        showSlide(index + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var next = Number(dot.getAttribute('data-hero-dot')) || 0;
        showSlide(next);
        start();
      });
    });

    var hero = document.querySelector('.hero-slider');

    if (hero) {
      hero.addEventListener('mouseenter', stop);
      hero.addEventListener('mouseleave', start);
    }

    start();
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  function initFilters() {
    var root = document.querySelector('[data-filter-root]');

    if (!root) {
      return;
    }

    var queryInput = root.querySelector('[data-filter-query]');
    var categorySelect = root.querySelector('[data-filter-category]');
    var regionSelect = root.querySelector('[data-filter-region]');
    var typeSelect = root.querySelector('[data-filter-type]');
    var yearSelect = root.querySelector('[data-filter-year]');
    var clearButton = root.querySelector('[data-filter-clear]');
    var countNode = root.querySelector('[data-filter-count]');
    var items = Array.prototype.slice.call(document.querySelectorAll('.js-filter-item'));

    function applyFilters() {
      var query = normalize(queryInput && queryInput.value);
      var category = categorySelect ? categorySelect.value : '';
      var region = regionSelect ? regionSelect.value : '';
      var type = typeSelect ? typeSelect.value : '';
      var year = yearSelect ? yearSelect.value : '';
      var visible = 0;

      items.forEach(function (item) {
        var text = normalize(item.getAttribute('data-search-text'));
        var pass = true;

        if (query && text.indexOf(query) === -1) {
          pass = false;
        }

        if (category && item.getAttribute('data-category') !== category) {
          pass = false;
        }

        if (region && item.getAttribute('data-region') !== region) {
          pass = false;
        }

        if (type && item.getAttribute('data-type') !== type) {
          pass = false;
        }

        if (year && item.getAttribute('data-year') !== year) {
          pass = false;
        }

        item.classList.toggle('is-hidden-by-filter', !pass);

        if (pass) {
          visible += 1;
        }
      });

      if (countNode) {
        countNode.textContent = String(visible);
      }
    }

    [queryInput, categorySelect, regionSelect, typeSelect, yearSelect].forEach(function (control) {
      if (control) {
        control.addEventListener('input', applyFilters);
        control.addEventListener('change', applyFilters);
      }
    });

    if (clearButton) {
      clearButton.addEventListener('click', function () {
        if (queryInput) {
          queryInput.value = '';
        }

        [categorySelect, regionSelect, typeSelect, yearSelect].forEach(function (select) {
          if (select) {
            select.value = '';
          }
        });

        applyFilters();
      });
    }

    var params = new URLSearchParams(window.location.search);
    var q = params.get('q');

    if (q && queryInput) {
      queryInput.value = q;
    }

    applyFilters();
  }

  function initPlayers() {
    var shells = Array.prototype.slice.call(document.querySelectorAll('.video-shell'));

    shells.forEach(function (shell) {
      var video = shell.querySelector('video[data-video-src]');
      var button = shell.querySelector('[data-play-video]');
      var note = document.querySelector('[data-player-note]');
      var hlsInstance = null;
      var initialized = false;

      if (!video || !button) {
        return;
      }

      function setNote(message) {
        if (note) {
          note.textContent = message;
        }
      }

      function attachSource() {
        if (initialized) {
          return;
        }

        initialized = true;
        var source = video.getAttribute('data-video-src');

        if (!source) {
          setNote('未找到播放源。');
          return;
        }

        if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = source;
          setNote('正在使用浏览器原生 HLS 播放能力。');
          return;
        }

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: false,
            backBufferLength: 90
          });
          hlsInstance.loadSource(source);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.ERROR, function (_, data) {
            if (data && data.fatal) {
              setNote('播放源加载失败，可刷新页面后重试。');
            }
          });
          setNote('HLS 播放器已初始化，正在载入视频。');
          return;
        }

        video.src = source;
        setNote('当前浏览器不支持 HLS.js，已尝试直接加载播放源。');
      }

      function playVideo() {
        attachSource();
        button.classList.add('is-hidden');

        var playPromise = video.play();

        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(function () {
            setNote('浏览器阻止了自动播放，请再次点击视频控件播放。');
          });
        }
      }

      button.addEventListener('click', playVideo);
      video.addEventListener('play', function () {
        button.classList.add('is-hidden');
      });
      video.addEventListener('pause', function () {
        if (!video.ended) {
          button.classList.remove('is-hidden');
        }
      });
      window.addEventListener('beforeunload', function () {
        if (hlsInstance) {
          hlsInstance.destroy();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initHeroSlider();
    initFilters();
    initPlayers();
  });
})();
