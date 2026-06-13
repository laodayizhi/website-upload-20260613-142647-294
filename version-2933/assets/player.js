(function () {
    var players = Array.prototype.slice.call(document.querySelectorAll("[data-player]"));

    players.forEach(function (root) {
        var video = root.querySelector("video");
        var button = root.querySelector("[data-play-button]");
        var stream = video ? video.getAttribute("data-stream") : "";
        var hls = null;
        var ready = false;

        function attach() {
            if (!video || ready || !stream) {
                return;
            }

            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = stream;
                ready = true;
                return;
            }

            if (window.Hls && window.Hls.isSupported()) {
                hls = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true,
                    backBufferLength: 90
                });
                hls.loadSource(stream);
                hls.attachMedia(video);
                hls.on(window.Hls.Events.ERROR, function (eventName, detail) {
                    if (!detail || !detail.fatal) {
                        return;
                    }
                    if (detail.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                        hls.startLoad();
                    } else if (detail.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                        hls.recoverMediaError();
                    } else {
                        hls.destroy();
                    }
                });
                ready = true;
                return;
            }

            video.src = stream;
            ready = true;
        }

        function begin() {
            attach();
            if (button) {
                button.classList.add("is-hidden");
            }
            var play = video.play();
            if (play && typeof play.catch === "function") {
                play.catch(function () {
                    if (button) {
                        button.classList.remove("is-hidden");
                    }
                });
            }
        }

        if (button) {
            button.addEventListener("click", begin);
        }

        if (video) {
            video.addEventListener("play", function () {
                if (button) {
                    button.classList.add("is-hidden");
                }
            });
            video.addEventListener("pause", function () {
                if (button && video.currentTime === 0) {
                    button.classList.remove("is-hidden");
                }
            });
            video.addEventListener("click", function () {
                if (video.paused) {
                    begin();
                }
            });
            video.addEventListener("loadedmetadata", function () {
                root.classList.add("loaded");
            });
        }

        window.addEventListener("beforeunload", function () {
            if (hls) {
                hls.destroy();
            }
        });
    });
})();
