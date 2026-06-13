function ready(callback) {
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", callback);
    } else {
        callback();
    }
}

ready(function () {
    var toggle = document.querySelector("[data-nav-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");
    if (toggle && mobileNav) {
        toggle.addEventListener("click", function () {
            mobileNav.classList.toggle("open");
        });
    }

    var hero = document.querySelector("[data-hero]");
    if (hero) {
        var slides = Array.from(hero.querySelectorAll("[data-hero-slide]"));
        var dots = Array.from(hero.querySelectorAll("[data-hero-dot]"));
        var activeIndex = 0;
        var showSlide = function (index) {
            activeIndex = index;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === activeIndex);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle("is-active", dotIndex === activeIndex);
            });
        };
        dots.forEach(function (dot, index) {
            dot.addEventListener("click", function () {
                showSlide(index);
            });
        });
        if (slides.length > 1) {
            window.setInterval(function () {
                showSlide((activeIndex + 1) % slides.length);
            }, 5200);
        }
    }

    var input = document.querySelector("[data-search-input]");
    var buttons = Array.from(document.querySelectorAll("[data-filter-button]"));
    var cards = Array.from(document.querySelectorAll("[data-movie-card]"));
    var count = document.querySelector("[data-result-count]");
    var activeFilter = "all";

    var normalize = function (value) {
        return (value || "").toString().trim().toLowerCase();
    };

    var refresh = function () {
        var query = normalize(input ? input.value : "");
        var shown = 0;
        cards.forEach(function (card) {
            var text = normalize([
                card.dataset.title,
                card.dataset.tags,
                card.dataset.category,
                card.dataset.genre,
                card.dataset.year
            ].join(" "));
            var matchesQuery = !query || text.indexOf(query) !== -1;
            var matchesFilter = activeFilter === "all" || text.indexOf(normalize(activeFilter)) !== -1;
            var visible = matchesQuery && matchesFilter;
            card.classList.toggle("is-hidden", !visible);
            if (visible) {
                shown += 1;
            }
        });
        if (count) {
            count.textContent = "当前显示 " + shown + " 部影片";
        }
    };

    if (input || buttons.length) {
        if (input) {
            input.addEventListener("input", refresh);
        }
        buttons.forEach(function (button) {
            button.addEventListener("click", function () {
                activeFilter = button.dataset.filterButton || "all";
                buttons.forEach(function (item) {
                    item.classList.toggle("active", item === button);
                });
                refresh();
            });
        });
        refresh();
    }
});
