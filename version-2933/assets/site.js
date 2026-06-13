(function () {
    var toggle = document.querySelector("[data-menu-toggle]");
    var panel = document.querySelector("[data-nav-panel]");
    if (toggle && panel) {
        toggle.addEventListener("click", function () {
            panel.classList.toggle("open");
        });
    }

    var hero = document.querySelector("[data-hero]");
    if (hero) {
        var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
        var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
        var previous = hero.querySelector("[data-hero-prev]");
        var next = hero.querySelector("[data-hero-next]");
        var active = 0;
        var timer = null;

        function show(index) {
            if (!slides.length) {
                return;
            }
            active = (index + slides.length) % slides.length;
            slides.forEach(function (slide, i) {
                slide.classList.toggle("active", i === active);
            });
            dots.forEach(function (dot, i) {
                dot.classList.toggle("active", i === active);
                dot.setAttribute("aria-pressed", i === active ? "true" : "false");
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(active + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        if (previous) {
            previous.addEventListener("click", function () {
                stop();
                show(active - 1);
                start();
            });
        }

        if (next) {
            next.addEventListener("click", function () {
                stop();
                show(active + 1);
                start();
            });
        }

        dots.forEach(function (dot, i) {
            dot.addEventListener("click", function () {
                stop();
                show(i);
                start();
            });
        });

        show(0);
        start();
    }

    var filterInput = document.querySelector("[data-filter-input]");
    var cards = Array.prototype.slice.call(document.querySelectorAll("[data-movie-card]"));
    var empty = document.querySelector("[data-empty]");
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q") || "";

    function normalize(value) {
        return (value || "").toString().trim().toLowerCase();
    }

    function filterCards(value) {
        var keyword = normalize(value);
        var shown = 0;
        cards.forEach(function (card) {
            var haystack = normalize(card.getAttribute("data-search") || card.textContent);
            var visible = !keyword || haystack.indexOf(keyword) !== -1;
            card.style.display = visible ? "" : "none";
            if (visible) {
                shown += 1;
            }
        });
        if (empty) {
            empty.classList.toggle("show", shown === 0);
        }
    }

    if (filterInput) {
        if (query) {
            filterInput.value = query;
        }
        filterCards(filterInput.value);
        filterInput.addEventListener("input", function () {
            filterCards(filterInput.value);
        });
    }
})();
