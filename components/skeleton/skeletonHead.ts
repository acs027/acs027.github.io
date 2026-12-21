import { ART_COLUMN_BREAKPOINTS, ART_GAP } from "@/data/artworks";

/**
 * Runs in <head> before the first paint. It picks the skeleton for this URL and
 * the visitor's language, and hides the real page until the app calls
 * window.__revealApp() (app/_layout.tsx). Without JavaScript none of this runs,
 * so the static page is shown as it is.
 */
export const SKELETON_SCRIPT = `(function () {
  var root = document.documentElement;
  var path = location.pathname.replace(/\\.html$/, "").replace(/\\/index$/, "").replace(/\\/+$/, "") || "/";
  var page =
    path === "/" ? "home" :
    path === "/art" ? "art" :
    path === "/ios" || path.indexOf("/ios/") === 0 || path === "/projects" ? "ios" : "";
  if (!page) return;

  // Same rule as expo-localization: the first preferred language.
  var language = ((navigator.languages && navigator.languages[0]) || navigator.language || "en").split("-")[0].toLowerCase();
  root.setAttribute("data-skeleton", page);
  root.setAttribute("data-skeleton-lang", language === "tr" ? "tr" : "en");
  root.classList.add("sk-loading");

  window.__revealApp = function () {
    if (root.classList.contains("sk-revealed")) return;
    root.classList.add("sk-revealed");
    setTimeout(function () { root.classList.remove("sk-loading"); }, 400);
  };
  // Never keep the page hidden if the app fails: show it on an uncaught error,
  // or a few seconds after everything has loaded.
  window.addEventListener("error", function () { window.__revealApp(); });
  window.addEventListener("load", function () { setTimeout(window.__revealApp, 4000); });
})();`;

const FONT = `-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif`;

// Media queries for "width < N", the way the components compare window widths.
const below = (width: number) => `@media (max-width: ${width - 0.02}px)`;

const artColumnRules = ART_COLUMN_BREAKPOINTS.map(({ minWidth, columns }, i) => {
  const next = ART_COLUMN_BREAKPOINTS[i + 1];
  const range = [
    minWidth > 0 ? `(min-width: ${minWidth}px)` : "",
    next ? `(max-width: ${next.minWidth - 0.02}px)` : "",
  ].filter(Boolean).join(" and ");
  return `@media ${range || "all"} { .sk .sk-art-${columns} { display: flex; } }`;
}).join("\n");

export const SKELETON_CSS = `
html, body { background-color: #000; }

/* The real page stays hidden, then fades in over the skeleton. */
html.sk-loading #root { opacity: 0; pointer-events: none; position: relative; z-index: 1; }
html.sk-loading.sk-revealed #root { opacity: 1; transition: opacity 0.3s ease-out; }

.sk { display: none; }
html.sk-loading .sk {
  display: flex; flex-direction: column; position: fixed; inset: 0; z-index: 0;
  overflow: hidden; pointer-events: none; background-color: #000;
  font: 14px ${FONT}; color: transparent;
}
.sk-page { display: none !important; }
html[data-skeleton="home"] .sk-home,
html[data-skeleton="ios"] .sk-ios,
html[data-skeleton="art"] .sk-art { display: flex !important; }
html:not([data-skeleton-lang="tr"]) .sk-tr,
html[data-skeleton-lang="tr"] .sk-en { display: none; }

/* react-native-web's base style for every View. */
.sk div {
  display: flex; flex-direction: column; align-items: stretch; flex-basis: auto;
  flex-shrink: 0; box-sizing: border-box; position: relative; min-width: 0; min-height: 0;
  margin: 0; padding: 0; border: 0 solid transparent;
}
/* Text. */
.sk .sk-t { display: block; white-space: pre-wrap; overflow-wrap: break-word; }

/* Placeholder shapes. */
.sk-bar, .sk-wave, .sk-social-icon, .sk-chevron, .sk-lang, .sk-menu, .sk-project-card, .sk-art-tile, .sk-art-back {
  animation: sk-pulse 1.6s ease-in-out infinite;
}
.sk-bar {
  background-color: rgba(255, 255, 255, 0.1); border-radius: 6px;
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
}
/* Text inside a box is not drawn: only the box is. The text stays in the markup,
   invisible, so the box keeps the size the real text gives it. */
.sk-area-card .sk-bar, .sk-area-card .sk-chevron,
.sk-badge .sk-bar, .sk-glass .sk-bar, .sk-header .sk-bar {
  background-color: transparent !important; animation: none;
}
.sk-area-card, .sk-badge, .sk-glass { animation: sk-pulse 1.6s ease-in-out infinite; }
.sk .sk-glass .sk-stats, .sk .sk-glass .sk-stat-second { border-color: transparent; }
@keyframes sk-pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
@media (prefers-reduced-motion: reduce) { .sk * { animation: none !important; } }

.sk-page { flex: 1 0 auto; }

/* app/index.tsx */
.sk .sk-home-content { flex-grow: 1; align-items: center; justify-content: center; padding: 24px; gap: 16px; }
.sk .sk-area-card {
  flex-direction: row; align-items: center; width: 100%; max-width: 480px;
  padding: 20px; border-radius: 16px; background-color: rgba(28, 28, 30, 0.7);
}
.sk .sk-area-text { flex: 1 1 0%; gap: 4px; }
.sk .sk-area-title { font-size: 20px; font-weight: bold; }
.sk .sk-area-description { font-size: 16px; line-height: 24px; }
.sk .sk-chevron { width: 20px; height: 20px; border-radius: 6px; background-color: rgba(255, 255, 255, 0.1); }

/* components/about/AboutMe.tsx */
.sk .sk-about { padding: 80px 0; width: 100%; align-items: center; }
.sk .sk-about-wrap { width: 90%; max-width: 1100px; flex-direction: row; align-items: center; gap: 40px; }
.sk .sk-about-intro { flex: 1 1 0%; align-items: flex-start; }
.sk .sk-about-intro.sk-centered { align-items: center; }
.sk .sk-badge {
  background-color: rgba(0, 122, 255, 0.1); padding: 6px 12px; border-radius: 8px;
  margin-bottom: 20px; border: 1px solid rgba(0, 122, 255, 0.2);
}
.sk .sk-badge-text { font-size: 12px; line-height: 24px; font-weight: 800; letter-spacing: 2px; }
.sk .sk-hero { font-size: 48px; line-height: 56px; font-weight: 800; letter-spacing: -1px; }
.sk .sk-hero-name { margin-bottom: 16px; }
.sk .sk-wave {
  display: inline-block; width: 36px; height: 28px; border-radius: 8px;
  vertical-align: middle; background-color: rgba(255, 255, 255, 0.1);
}
/* components/social/SocialView.tsx: 54px icons, 8px side margins, 12px gaps. */
.sk .sk-social { flex-direction: row; flex-wrap: wrap; gap: 12px; justify-content: center; align-items: center; margin: 24px 0; }
.sk .sk-social-icon { width: 54px; height: 54px; margin: 3px 8px; border-radius: 50%; background-color: rgba(255, 255, 255, 0.14); }
.sk .sk-about-story { flex: 1.2 1 0%; }
.sk .sk-glass {
  border-radius: 32px; padding: 32px; border: 1px solid rgba(255, 255, 255, 0.1);
  background-color: rgba(28, 28, 30, 0.6);
}
.sk .sk-paragraph { font-size: 17px; line-height: 28px; margin-bottom: 32px; }
.sk .sk-stats { flex-direction: row; padding-top: 24px; border-top: 1px solid rgba(255, 255, 255, 0.05); }
.sk .sk-stat { flex: 1 1 0%; padding: 0 16px; gap: 4px; }
.sk .sk-stat-second { border-left: 1px solid rgba(255, 255, 255, 0.1); }
.sk .sk-stat-label { font-size: 10px; line-height: 24px; letter-spacing: 1.5px; font-weight: 700; }
.sk .sk-stat-value { font-size: 15px; line-height: 24px; font-weight: 600; }

${below(768)} {
  .sk .sk-about { padding: 40px 0; }
  .sk .sk-about-wrap { flex-direction: column; gap: 30px; width: 95%; }
  .sk .sk-about-intro { align-items: center; width: 100%; }
  .sk .sk-hero { font-size: 36px; line-height: 42px; text-align: center; }
  .sk .sk-about-story { width: 100%; }
  .sk .sk-glass { padding: 20px; border-radius: 24px; }
  .sk .sk-paragraph { font-size: 15px; line-height: 24px; margin-bottom: 24px; }
}
${below(480)} {
  .sk .sk-about { padding-bottom: 60px; }
  .sk .sk-hero { font-size: 32px; line-height: 38px; }
  .sk .sk-glass { padding: 16px; border-radius: 20px; }
  .sk .sk-paragraph { font-size: 14px; line-height: 22px; margin-bottom: 20px; }
  .sk .sk-stats { flex-direction: column; gap: 16px; padding-top: 16px; }
  .sk .sk-stat { padding: 0; }
  .sk .sk-stat-second { border-left: 0; border-top: 1px solid rgba(255, 255, 255, 0.1); padding-top: 16px; }
}

/* components/header/HeaderNavBar.tsx */
.sk .sk-header {
  position: absolute; top: 0; left: 0; width: 100%; z-index: 2;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1); background-color: rgba(28, 28, 30, 0.7);
}
.sk .sk-header-bar {
  height: 64px; max-width: 1200px; width: 100%; align-self: center; flex-direction: row;
  align-items: center; justify-content: space-between; padding: 0 24px;
}
.sk .sk-logo { font-size: 20px; font-weight: 900; letter-spacing: -1px; }
.sk .sk-nav { position: absolute; left: 50%; transform: translateX(-50%); flex-direction: row; gap: 32px; }
.sk .sk-nav-item { padding: 8px 0; align-items: center; }
.sk .sk-nav-text { font-size: 14px; line-height: 24px; font-weight: 600; }
.sk .sk-header-tools { flex-direction: row; align-items: center; gap: 12px; }
.sk .sk-lang { width: 54px; height: 28px; border-radius: 12px; background-color: rgba(10, 132, 255, 0.45); }
.sk .sk-menu { display: none; width: 36px; height: 36px; border-radius: 8px; background-color: rgba(255, 255, 255, 0.1); }
${below(850)} {
  .sk .sk-nav { display: none; }
  .sk .sk-menu { display: flex; }
}

/* app/ios/index.tsx sections and components/project/Projects.tsx */
.sk .sk-section { padding: 40px 24px; justify-content: center; align-items: center; width: 100%; }
.sk .sk-projects { padding: 60px 0; width: 100%; align-items: center; }
.sk .sk-projects-header { align-items: center; margin-bottom: 48px; }
.sk .sk-projects-label { font-size: 12px; line-height: 24px; letter-spacing: 4px; font-weight: 700; margin-bottom: 8px; }
.sk .sk-projects-label .sk-bar { background-color: rgba(10, 132, 255, 0.3); }
.sk .sk-projects-title { font-size: 34px; line-height: 24px; font-weight: 800; letter-spacing: -1px; }
.sk .sk-project-card {
  width: 95%; max-width: 1100px; height: 560px; border-radius: 24px;
  border: 1px solid rgba(255, 255, 255, 0.1); background-color: rgba(28, 28, 30, 0.7);
}

/* app/art.tsx. The real grid scrolls with a visible scrollbar, so this one
   reserves the same width for it. */
.sk .sk-art { height: 100%; overflow-y: scroll; }
.sk .sk-art-grid { display: none; flex-direction: row; align-items: flex-start; gap: ${ART_GAP}px; padding: ${ART_GAP}px; }
.sk .sk-art-column { flex: 1 1 0%; gap: ${ART_GAP}px; }
.sk .sk-art-tile { width: 100%; border-radius: 6px; background-color: #1C1C1E; }
.sk .sk-art-back {
  position: absolute; top: 16px; left: 16px; width: 44px; height: 44px; border-radius: 22px;
  background-color: rgba(28, 28, 30, 0.75);
}
${artColumnRules}
`;
