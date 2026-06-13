export function createPlayer(elementId, videoUrl) {
    var shell = document.getElementById(elementId);
    if (!shell) {
        return;
    }
    var video = shell.querySelector("video");
    var layer = shell.querySelector(".play-layer");
    var hlsInstance = null;
    var started = false;

    var start = function () {
        if (!video) {
            return;
        }
        if (!started) {
            started = true;
            shell.classList.add("is-playing");
            if (video.canPlayType("application/vnd.apple.mpegurl")) {
                video.src = videoUrl;
            } else if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new window.Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(videoUrl);
                hlsInstance.attachMedia(video);
            } else {
                video.src = videoUrl;
            }
        }
        var playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
            playPromise.catch(function () {
                shell.classList.remove("is-playing");
            });
        }
    };

    if (layer) {
        layer.addEventListener("click", start);
    }
    if (video) {
        video.addEventListener("click", function () {
            if (!started) {
                start();
            }
        });
        video.addEventListener("play", function () {
            shell.classList.add("is-playing");
        });
        video.addEventListener("ended", function () {
            if (hlsInstance && typeof hlsInstance.stopLoad === "function") {
                hlsInstance.stopLoad();
            }
        });
    }
}
