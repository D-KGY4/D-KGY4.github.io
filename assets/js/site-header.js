(function () {
  const path = window.location.pathname;
  const isSubPage = path.includes("/projects/") || path.includes("/utils/");
  const prefix = isSubPage ? "../" : "";

  function renderHeader() {
    const slot = document.getElementById("siteHeaderSlot");
    if (!slot) return;

    slot.innerHTML = `
      <header>
        <div class="container nav-inner">
          <a href="${prefix}index.html" class="brand">
            <span class="brand-dot"></span>
            <span>Dev Hub · 안드로이드 퀘이지와잇</span>
          </a>

          <div class="nav-menus" id="navMenus">
            <div class="dropdown" data-dropdown="projects">
              <button type="button" class="nav-link dropdown-toggle" aria-expanded="false">
                <span>프로젝트</span>
                <span aria-hidden="true">▾</span>
              </button>
              <div class="dropdown-menu" id="projectsDropdownMenu"></div>
            </div>

            <div class="dropdown" data-dropdown="utils">
              <button type="button" class="nav-link dropdown-toggle" aria-expanded="false">
                <span>웹 형 도구</span>
                <span aria-hidden="true">▾</span>
              </button>
              <div class="dropdown-menu" id="utilsDropdownMenu"></div>
            </div>
          </div>

          <button type="button" id="themeToggleBtn" class="btn" aria-label="테마 전환">
            <span id="themeIcon">☀️</span>
            <span id="themeLabel">라이트 모드</span>
          </button>
        </div>
      </header>
    `;

    document.dispatchEvent(new CustomEvent("siteHeaderReady"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderHeader);
  } else {
    renderHeader();
  }
})();