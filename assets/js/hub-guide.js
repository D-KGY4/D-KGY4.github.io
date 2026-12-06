(function () {
  const CSS_HREF = "assets/css/hub-guide.css";
  const MAX_ITEMS = 3;

  const HUB_GUIDE_DATA = {
    eyebrow: "HUB OVERVIEW",
    heading: "주요 프로젝트 및 웹 도구 안내",
    items: [
      {
        category: "ANDROID APP",
        title: "마작 위험패 AI",
        status: "개발 완료",
        statusType: "done",
        description:
          "버림패와 국면 흐름을 바탕으로 타패 위험도를 분석해 주는 안드로이드 앱입니다. (Kotlin · Android Jetpack Compose · Python 학습 모델)",
        roadmapTitle: "추가 개발 예정",
        roadmapText:
          "Python 학습 모델 고도화 및 실시간 화면 인식을 위한 OCR·타패 이미지 매칭 시스템 추가 개발 예정",
        linkLabel: "프로젝트 페이지 보기 →",
        href: "projects/mahjong-risk-ai.html",
        dropdownKey: "projects"
      },
      // {
      //   category: "WEB UTILITY",
      //   title: "일상·개발 보조 웹 도구",
      //   status: "준비 중",
      //   statusType: "planned",
      //   description:
      //     "별도 설치 없이 브라우저에서 바로 실행해 쓸 수 있는 가벼운 실용 유틸리티를 순차적으로 추가할 예정입니다.",
      //   roadmapTitle: "추후 확장",
      //   roadmapText: "취미 및 개발 과정에서 자주 쓰는 계산·확인 도구 모음",
      //   linkLabel: "'웹 형 도구' 메뉴 보기 →",
      //   href: "#navMenus",
      //   dropdownKey: "utils"
      // },
      // {
      //   category: "NEXT PROJECT",
      //   title: "추가 프로젝트 슬롯",
      //   status: "예정",
      //   statusType: "planned",
      //   description:
      //     "일상 속 아이디어와 취미에서 출발한 새로운 안드로이드 앱이나 유틸리티가 정리되는 대로 이곳에 이어집니다.",
      //   roadmapTitle: "확장 안내",
      //   roadmapText: "메인 허브 카드는 최대 3개 항목까지 깔끔하게 요약 표시",
      //   linkLabel: "메뉴 열기 →",
      //   href: "#navMenus",
      //   dropdownKey: "projects"
      // }
    ],
    footerText: "© 2026 Dev Hub · 안드로이드 퀘이지와잇",
    footerNote: "Android · Kotlin · Java"
  };

  function ensureStylesheet() {
    if (document.querySelector(`link[href="${CSS_HREF}"]`)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = CSS_HREF;
    document.head.appendChild(link);
  }

  function renderHubGuide() {
    const slot = document.getElementById("hubGuideSlot");
    if (!slot) return;

    ensureStylesheet();

    const visibleItems = HUB_GUIDE_DATA.items.slice(0, MAX_ITEMS);

    const rowsHtml = visibleItems
      .map((item) => {
        const badgeClass =
          item.statusType === "done" ? "hub-badge--done" : "hub-badge--planned";

        const roadmapHtml = item.roadmapText
          ? `
            <div class="hub-roadmap-box">
              <span class="hub-roadmap-label">${item.roadmapTitle || "추가 개발"}</span>
              <span>${item.roadmapText}</span>
            </div>
          `
          : "";

        const linkAttrs = item.href.startsWith("#")
          ? `href="${item.href}" data-open-dropdown="${item.dropdownKey}"`
          : `href="${item.href}"`;

        return `
          <article class="hub-item-row">
            <span class="hub-item-category">${item.category}</span>
            <div class="hub-item-main">
              <div class="hub-item-title-line">
                <h3 class="hub-item-title">${item.title}</h3>
                <span class="hub-badge ${badgeClass}">${item.status}</span>
              </div>
              <p class="hub-item-desc">${item.description}</p>
              ${roadmapHtml}
            </div>
            <div class="hub-item-action">
              <a ${linkAttrs} class="guide-link">${item.linkLabel}</a>
            </div>
          </article>
        `;
      })
      .join("");

    slot.innerHTML = `
      <section class="hub-guide-section" aria-label="허브 가이드">
        <div class="hub-guide-header">
          <p class="hub-guide-eyebrow">${HUB_GUIDE_DATA.eyebrow}</p>
          <h2 class="hub-guide-heading">${HUB_GUIDE_DATA.heading}</h2>
        </div>
        <div class="hub-panel-card">
          <div class="hub-item-list">
            ${rowsHtml}
          </div>
        </div>
      </section>
      <footer class="site-footer">
        <div class="site-footer-inner">
          <span>${HUB_GUIDE_DATA.footerText}</span>
          <span>${HUB_GUIDE_DATA.footerNote}</span>
        </div>
      </footer>
    `;

    slot.querySelectorAll("[data-open-dropdown]").forEach((link) => {
      link.addEventListener("click", (e) => {
        const key = link.getAttribute("data-open-dropdown");
        const targetDropdown = document.querySelector(`.dropdown[data-dropdown="${key}"]`);
        const toggle = targetDropdown?.querySelector(".dropdown-toggle");
        if (targetDropdown && toggle) {
          e.preventDefault();
          e.stopPropagation();
          window.scrollTo({ top: 0, behavior: "smooth" });
          document.querySelectorAll(".dropdown").forEach((dd) => {
            dd.classList.remove("open");
            dd.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
          });
          targetDropdown.classList.add("open");
          toggle.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderHubGuide);
  } else {
    renderHubGuide();
  }
})();