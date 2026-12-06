(function () {
  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return "00:00";
    const total = Math.floor(sec);
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function parseMarkers(playerEl) {
    const raw = playerEl.getAttribute("data-markers");
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((m) => ({
          time: Number(m.time),
          title: String(m.title || ""),
          desc: String(m.desc || "")
        }))
        .filter((m) => Number.isFinite(m.time) && m.time >= 0 && m.title)
        .sort((a, b) => a.time - b.time);
    } catch {
      return [];
    }
  }

  function initScrubber(playerEl) {
    const video = playerEl.querySelector(".project-demo-video");
    const progressWrap = playerEl.querySelector(".video-progress-wrap");
    const progressFill = playerEl.querySelector(".video-progress-fill");
    const playBtn = playerEl.querySelector("[data-video-play]");
    const muteBtn = playerEl.querySelector("[data-video-mute]");
    const fullscreenBtn = playerEl.querySelector("[data-video-fullscreen]");
    const timeReadout = playerEl.querySelector("[data-video-time]");
    const chapterListEl = playerEl.closest(".video-frame")?.querySelector(".video-chapter-list");

    if (!video || !progressWrap) return;

    const markers = parseMarkers(playerEl);

    // 진행바 마커 레이어 생성
    let markersLayer = progressWrap.querySelector(".video-markers-layer");
    if (!markersLayer) {
      markersLayer = document.createElement("div");
      markersLayer.className = "video-markers-layer";
      progressWrap.appendChild(markersLayer);
    }

    // 프레임 추출용 오프스크린 비디오 & 캔버스 (분리 테스트용으로 소스 요청 비활성화)
    const previewVideo = document.createElement("video");
    previewVideo.muted = true;
    previewVideo.playsInline = true;
    previewVideo.preload = "none";

    const previewPopup = document.createElement("div");
    previewPopup.className = "video-hover-preview";

    const previewMarkerLabel = document.createElement("span");
    previewMarkerLabel.className = "video-hover-marker-title";
    previewMarkerLabel.style.display = "none";

    const previewCanvas = document.createElement("canvas");
    previewCanvas.className = "video-hover-canvas";
    previewCanvas.width = 168;
    previewCanvas.height = 96;

    const previewTimeLabel = document.createElement("span");
    previewTimeLabel.className = "video-hover-time";
    previewTimeLabel.textContent = "00:00";

    previewPopup.appendChild(previewMarkerLabel);
    previewPopup.appendChild(previewCanvas);
    previewPopup.appendChild(previewTimeLabel);

    function mountPopup() {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      const targetParent = fsEl && playerEl.contains(fsEl)
        ? fsEl
        : fsEl === playerEl
          ? playerEl
          : document.body;

      if (previewPopup.parentElement !== targetParent) {
        targetParent.appendChild(previewPopup);
      }
    }

    mountPopup();

    document.addEventListener("fullscreenchange", () => {
      previewPopup.classList.remove("is-visible");
      mountPopup();
    });

    document.addEventListener("webkitfullscreenchange", () => {
      previewPopup.classList.remove("is-visible");
      mountPopup();
    });

    const ctx = previewCanvas.getContext("2d");
    let isSeekingPreview = false;
    let pendingTargetTime = null;

    function updateMainProgress() {
      const dur = video.duration || 0;
      const cur = video.currentTime || 0;
      const pct = dur > 0 ? (cur / dur) * 100 : 0;
      if (progressFill) {
        progressFill.style.width = `${pct}%`;
      }
      if (timeReadout) {
        timeReadout.textContent = `${formatTime(cur)} / ${formatTime(dur)}`;
      }
    }

    function seekToTime(sec) {
      const dur = Number.isFinite(video.duration) ? video.duration : 0;
      const target = dur > 0 ? Math.max(0, Math.min(sec, dur)) : Math.max(0, sec);

      video.currentTime = target;
      updateMainProgress();
    }

    function renderMarkers() {
      const dur = video.duration || 0;
      markersLayer.innerHTML = "";

      if (dur <= 0 || markers.length === 0) return;

      markers.forEach((m) => {
        const pct = Math.max(0, Math.min(100, (m.time / dur) * 100));
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = "video-marker";
        dot.style.left = `${pct}%`;
        dot.setAttribute("aria-label", `${formatTime(m.time)} ${m.title}`);
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          seekToTime(m.time);
        });
        markersLayer.appendChild(dot);
      });
    }

    function renderChapterList() {
      if (!chapterListEl || markers.length === 0) return;
      chapterListEl.innerHTML = "";

      markers.forEach((m) => {
        const li = document.createElement("li");
        li.className = "video-chapter-item";
        li.tabIndex = 0;
        li.setAttribute("role", "button");

        const timeSpan = document.createElement("span");
        timeSpan.className = "video-chapter-time";
        timeSpan.textContent = formatTime(m.time);

        const titleSpan = document.createElement("span");
        titleSpan.className = "video-chapter-label";
        titleSpan.textContent = m.title;

        li.appendChild(timeSpan);
        li.appendChild(titleSpan);

        if (m.desc) {
          const descSpan = document.createElement("span");
          descSpan.className = "video-chapter-desc";
          descSpan.textContent = `— ${m.desc}`;
          li.appendChild(descSpan);
        }

        const jump = () => seekToTime(m.time);
        li.addEventListener("click", jump);
        li.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            jump();
          }
        });

        chapterListEl.appendChild(li);
      });
    }

    renderChapterList();

    function findActiveMarker(sec) {
      const dur = video.duration || 1;
      const threshold = Math.max(1.5, dur * 0.025);
      return markers.find((m) => Math.abs(m.time - sec) <= threshold) || null;
    }

    function drawFrameAt(targetTime) {
      if (!previewVideo.src) return;
      if (!Number.isFinite(previewVideo.duration) || previewVideo.duration <= 0 || !ctx) return;

      const clamped = Math.max(0, Math.min(targetTime, previewVideo.duration));

      if (isSeekingPreview) {
        pendingTargetTime = clamped;
        return;
      }

      isSeekingPreview = true;
      previewVideo.currentTime = clamped;
    }

    previewVideo.addEventListener("seeked", () => {
      if (ctx && previewVideo.videoWidth && previewVideo.videoHeight) {
        const ratio = previewVideo.videoHeight / previewVideo.videoWidth;
        previewCanvas.width = 168;
        previewCanvas.height = Math.max(64, Math.round(168 * ratio));
        ctx.drawImage(previewVideo, 0, 0, previewCanvas.width, previewCanvas.height);
      }

      isSeekingPreview = false;
      if (pendingTargetTime !== null) {
        const next = pendingTargetTime;
        pendingTargetTime = null;
        drawFrameAt(next);
      }
    });

    function getRatioFromEvent(e) {
      const rect = progressWrap.getBoundingClientRect();
      if (rect.width <= 0) return 0;
      return Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    }

    progressWrap.addEventListener("pointermove", (e) => {
      mountPopup();

      const dur = video.duration || 0;
      const ratio = getRatioFromEvent(e);
      const hoverSec = ratio * dur;
      const rect = progressWrap.getBoundingClientRect();

      const matchedMarker = findActiveMarker(hoverSec);
      if (matchedMarker) {
        previewMarkerLabel.textContent = matchedMarker.title;
        previewMarkerLabel.style.display = "block";
      } else {
        previewMarkerLabel.textContent = "";
        previewMarkerLabel.style.display = "none";
      }

      previewTimeLabel.textContent = formatTime(hoverSec);
      previewPopup.style.left = `${e.clientX}px`;
      previewPopup.style.top = `${rect.top - 10}px`;
      previewPopup.classList.add("is-visible");

      if (dur > 0) {
        drawFrameAt(hoverSec);
      }
    });

    progressWrap.addEventListener("pointerleave", () => {
      previewPopup.classList.remove("is-visible");
      pendingTargetTime = null;
    });

    progressWrap.addEventListener("click", (e) => {
      e.stopPropagation();
      const dur = Number.isFinite(video.duration) ? video.duration : 0;
      if (dur <= 0) return;
      const ratio = getRatioFromEvent(e);
      seekToTime(ratio * dur);
    });

    function togglePlay() {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    }

    playBtn?.addEventListener("click", togglePlay);
    video.addEventListener("click", togglePlay);

    video.addEventListener("play", () => {
      if (playBtn) playBtn.textContent = "일시정지";
    });

    video.addEventListener("pause", () => {
      if (playBtn) playBtn.textContent = "재생";
    });

    muteBtn?.addEventListener("click", () => {
      video.muted = !video.muted;
      muteBtn.textContent = video.muted ? "음소거 해제" : "음소거";
    });

    fullscreenBtn?.addEventListener("click", () => {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
      } else if (playerEl.requestFullscreen) {
        playerEl.requestFullscreen().catch(() => {});
      } else if (playerEl.webkitRequestFullscreen) {
        playerEl.webkitRequestFullscreen();
      }
    });

    video.addEventListener("loadedmetadata", () => {
      updateMainProgress();
      renderMarkers();
    });
    video.addEventListener("timeupdate", updateMainProgress);
  }

  function initAll() {
    document.querySelectorAll(".custom-video-player").forEach(initScrubber);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();