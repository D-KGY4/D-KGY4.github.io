(function () {
  let modalEl = null;
  let modalImg = null;
  let modalCaption = null;
  let lastFocusedTrigger = null;

  function createLightbox() {
    if (document.getElementById("imageLightbox")) return;

    modalEl = document.createElement("div");
    modalEl.id = "imageLightbox";
    modalEl.className = "image-lightbox";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.setAttribute("aria-label", "이미지 크게 보기");

    modalEl.innerHTML = `
      <div class="image-lightbox-dialog">
        <button type="button" class="image-lightbox-close" id="lightboxCloseBtn" aria-label="닫기">✕</button>
        <img src="" alt="" class="image-lightbox-img" id="lightboxImg" />
        <p class="image-lightbox-caption" id="lightboxCaption"></p>
      </div>
    `;

    document.body.appendChild(modalEl);

    modalImg = document.getElementById("lightboxImg");
    modalCaption = document.getElementById("lightboxCaption");
    const closeBtn = document.getElementById("lightboxCloseBtn");

    closeBtn?.addEventListener("click", closeLightbox);

    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl?.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }

  function openLightbox(imgEl) {
    createLightbox();
    if (!modalEl || !modalImg) return;

    lastFocusedTrigger = imgEl;
    const fullSrc = imgEl.getAttribute("data-full-src") || imgEl.currentSrc || imgEl.src;
    const altText = imgEl.alt || "확대된 이미지";

    modalImg.src = fullSrc;
    modalImg.alt = altText;

    if (modalCaption) {
      modalCaption.textContent = altText;
      modalCaption.style.display = altText ? "block" : "none";
    }

    modalEl.classList.add("is-open");
    document.body.style.overflow = "hidden";
    document.getElementById("lightboxCloseBtn")?.focus();
  }

  function closeLightbox() {
    if (!modalEl) return;
    modalEl.classList.remove("is-open");
    document.body.style.overflow = "";
    if (modalImg) {
      modalImg.src = "";
    }
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
      lastFocusedTrigger = null;
    }
  }

  function bindPreviewImages() {
    document.querySelectorAll(".preview-slot img").forEach((img) => {
      if (img.dataset.lightboxBound === "true") return;
      img.dataset.lightboxBound = "true";
      img.setAttribute("tabindex", "0");
      img.setAttribute("role", "button");

      img.addEventListener("click", () => openLightbox(img));
      img.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(img);
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      createLightbox();
      bindPreviewImages();
    });
  } else {
    createLightbox();
    bindPreviewImages();
  }
})();