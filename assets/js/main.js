const pathname = window.location.pathname;
const isDeepSubPage = /\/(projects|utils)\/[^/]+\//.test(pathname);
const isShallowSubPage =
  !isDeepSubPage && (pathname.includes("/projects/") || pathname.includes("/utils/"));

const assetPrefix = isDeepSubPage ? "../../" : isShallowSubPage ? "../" : "";
const projectPrefix = pathname.includes("/projects/")
  ? isDeepSubPage
    ? "../"
    : ""
  : `${assetPrefix}projects/`;
const utilPrefix = pathname.includes("/utils/")
  ? isDeepSubPage
    ? "../"
    : ""
  : `${assetPrefix}utils/`;

const NAV_DROPDOWNS = {
  projects: [
    {
      label: "마작 위험패 AI",
      href: `${projectPrefix}mahjong-risk-ai.html`,
      sub: "버림패·국면 기반 타패 위험도 분석 앱"
    }
  ],
  utils: [
    {
      label: "이미지 변환 도구",
      href: `${utilPrefix}image-converter/index.html`,
      sub: "PNG · JPEG · WebP 확장자 변환 및 용량 비교"
    }
  ]
};

function applyTheme(theme) {
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");

  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  if (themeIcon && themeLabel) {
    if (theme === "light") {
      themeIcon.textContent = "🌙";
      themeLabel.textContent = "다크 모드";
    } else {
      themeIcon.textContent = "☀️";
      themeLabel.textContent = "라이트 모드";
    }
  }
}

function renderEmptyDropdown(labelText = "곧 추가될 예정이에요") {
  return `
    <div class="dropdown-empty" role="status" aria-live="polite">
      <span class="dropdown-empty-label">${labelText}</span>
    </div>
  `;
}

function renderMenus() {
  const projectsMenu = document.getElementById("projectsDropdownMenu");
  const utilsMenu = document.getElementById("utilsDropdownMenu");

  const toHtml = (items) =>
    items
      .map(
        (item) => `
        <a href="${item.href}" class="dropdown-item">
          <span class="dropdown-item-title">${item.label}</span>
          <span class="dropdown-item-sub">${item.sub}</span>
        </a>
      `
      )
      .join("");

  if (projectsMenu) {
    projectsMenu.innerHTML =
      NAV_DROPDOWNS.projects.length > 0
        ? toHtml(NAV_DROPDOWNS.projects)
        : renderEmptyDropdown("곧 추가될 예정이에요");
  }

  if (utilsMenu) {
    utilsMenu.innerHTML =
      NAV_DROPDOWNS.utils.length > 0
        ? toHtml(NAV_DROPDOWNS.utils)
        : renderEmptyDropdown("곧 추가될 예정이에요");
  }
}

function syncHeaderState() {
  renderMenus();
  const savedTheme = localStorage.getItem("theme");
  const currentTheme =
    document.documentElement.getAttribute("data-theme") || savedTheme || "dark";
  applyTheme(currentTheme);
}

// 이벤트 위임: 헤더가 언제 렌더링되든 드롭다운 토글과 테마 버튼이 동작하도록 처리
document.addEventListener("click", (e) => {
  const toggle = e.target.closest(".dropdown-toggle");
  if (toggle) {
    e.stopPropagation();
    const currentDd = toggle.closest(".dropdown");
    const isOpen = currentDd?.classList.contains("open");

    document.querySelectorAll(".dropdown").forEach((dd) => {
      dd.classList.remove("open");
      dd.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
    });

    if (!isOpen && currentDd) {
      currentDd.classList.add("open");
      toggle.setAttribute("aria-expanded", "true");
    }
    return;
  }

  // 드롭다운 내부 메뉴 항목 클릭 시에는 닫히도록(href="#"일 때 등)
  if (!e.target.closest(".dropdown-menu")) {
    document.querySelectorAll(".dropdown").forEach((dd) => {
      dd.classList.remove("open");
      dd.querySelector(".dropdown-toggle")?.setAttribute("aria-expanded", "false");
    });
  }

  const themeBtn = e.target.closest("#themeToggleBtn");
  if (themeBtn) {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    applyTheme(current === "dark" ? "light" : "dark");
  }
});

document.addEventListener("siteHeaderReady", syncHeaderState);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", syncHeaderState);
} else {
  syncHeaderState();
}