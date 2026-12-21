"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const DARK_CSS = `
html[data-theme="dark"] {
  color-scheme: dark;
  --d-bg: #0f1411;
  --d-surface: #171e19;
  --d-surface2: #1e2721;
  --d-border: #2a362e;
  --d-text: #e6ede8;
  --d-muted: #9aaa9f;
  --d-accent: #4fb985;
}
html[data-theme="dark"] body,
html[data-theme="dark"] .app-shell,
html[data-theme="dark"] .main-shell,
html[data-theme="dark"] .content { background: var(--d-bg); color: var(--d-text); }

html[data-theme="dark"] .sidebar,
html[data-theme="dark"] .topbar,
html[data-theme="dark"] .card,
html[data-theme="dark"] .metric-card,
html[data-theme="dark"] .notice,
html[data-theme="dark"] .help-card,
html[data-theme="dark"] .settings-popover,
html[data-theme="dark"] .module-panel,
html[data-theme="dark"] .course-tile {
background:
    radial-gradient(
        circle at 15% 5%,
        rgba(255, 255, 255, 0.04),
        transparent 38%
    ),
    radial-gradient(
        circle at 100% 50%,
        rgba(255, 255, 255, 0.02),
        transparent 40%
    ),
    linear-gradient(
        145deg,
        #111111 0%,
        #080808 50%,
        #000000 100%
    );
 border-color: var(--d-border); color: var(--d-text);
}
html[data-theme="dark"] .nav-item { color: var(--d-muted); border:none;}
html[data-theme="dark"] .nav-item:hover,
html[data-theme="dark"] .nav-item.active { background: green; color: var(--d-text);border:none; }
html[data-theme="dark"] .metric-value { color: #ffffff; }
html[data-theme="dark"] p,
html[data-theme="dark"] .metric-sub,
html[data-theme="dark"] .module-intro,
html[data-theme="dark"] .stu-label,
html[data-theme="dark"] .settings-label,
html[data-theme="dark"] .axis span,
html[data-theme="dark"] .bar-column > span { color: var(--d-muted); }
html[data-theme="dark"] .sidebar-bottom {
   
    border-color: var(--d-border);
    color: var(--d-text);
}
    html[data-theme="dark"] .settings-menu button {
    background: var(--d-surface);
    border-color: var(--d-border);
    color: var(--d-text);
}
    html[data-theme="dark"] .data-table tbody tr:nth-child(2n) {
    background: transparent;
}
    html[data-theme="dark"] .page-heading {
   background:
    radial-gradient(
        circle at 15% 5%,
        rgba(255, 255, 255, 0.04),
        transparent 38%
    ),
    radial-gradient(
        circle at 100% 50%,
        rgba(255, 255, 255, 0.02),
        transparent 40%
    ),
    linear-gradient(
        145deg,
        #111111 0%,
        #080808 50%,
        #000000 100%
    );
}
    html[data-theme="dark"] .content {
    margin-top: 6%;
}
    html[data-theme="dark"] .page-heading h1,
html[data-theme="dark"] .module-view h1 {
    background: transparent;
   
    transition: background 0.3s ease, color 0.3s ease;
}
    /* Dark mode */
html[data-theme="dark"] .faculty-table-wrap {
  background: #111a17;
  border-color: #293a32;
}

html[data-theme="dark"] .faculty-table {
  color: #e5eee9;
}

html[data-theme="dark"] .faculty-table tbody td {
  border-color: #293a32;
}

html[data-theme="dark"] .faculty-table tbody tr:hover {
  background: rgba(20, 107, 70, 0.15);
}

html[data-theme="dark"] .faculty-table a {
  color: #65c99a;
}
html[data-theme="dark"] h1,
html[data-theme="dark"] h2,
html[data-theme="dark"] h3,
html[data-theme="dark"] strong,
html[data-theme="dark"] b { color: green; }

html[data-theme="dark"] input,
html[data-theme="dark"] select,
html[data-theme="dark"] textarea,
html[data-theme="dark"] .search-box {
  background: var(--d-surface2);  color: var(--d-text);
}
  html[data-theme="dark"] .section-caption {
    background: var(--d-surface);
    color: var(--d-text);
    border-color: var(--d-border);
    transition: all 0.3s ease;
}
    html[data-theme="dark"] .att-message {
    background: var(--d-surface);
    color: var(--d-text);
    border-color: var(--d-border);
    transition: all 0.3s ease;
}
    html[data-theme="dark"] .course-form .enq-consent {
    background: var(--d-surface);
    color: var(--d-text);
    border-color: var(--d-border);
    transition: all 0.3s ease;
}

html[data-theme="dark"] .course-form .enq-consent label {
    color: var(--d-text);
}

html[data-theme="dark"] .course-form .enq-consent input {
    accent-color: #146B46;
}
html[data-theme="dark"] .brand img {
    filter: brightness(0) saturate(100%)
            invert(55%) sepia(65%)
            saturate(550%) hue-rotate(45deg);
}
html[data-theme="dark"] .search-box input { background: transparent; }
html[data-theme="dark"] input::placeholder,
html[data-theme="dark"] textarea::placeholder { color: var(--d-muted); }

html[data-theme="dark"] .data-table th { background: var(--d-surface2); color:green; }
html[data-theme="dark"] .data-table td,
html[data-theme="dark"] .data-table th { border-color: var(--d-border); color:green; }
html[data-theme="dark"] .data-table tbody tr:hover { background: var(--d-surface2); }

html[data-theme="dark"] .course-btn.ghost,
html[data-theme="dark"] .icon-button,
html[data-theme="dark"] .enq-chip { background: var(--d-surface2); border-color: var(--d-border);  }
html[data-theme="dark"] .enq-chip.on { background: var(--d-accent); border-color: var(--d-accent); color: #08140d; }

html[data-theme="dark"] .enq-details,
html[data-theme="dark"] .stu-details,
html[data-theme="dark"] .course-fee { background: var(--d-surface2); border-color: var(--d-border); }
html[data-theme="dark"] .grid-lines i,
html[data-theme="dark"] .top-divider,
html[data-theme="dark"] .settings-divider { background: var(--d-border); border-color: var(--d-border); }

html[data-theme="dark"] .bar-dark,
html[data-theme="dark"] .legend-dark { background: #4fb985; }
html[data-theme="dark"] .bar-light,
html[data-theme="dark"] .legend-light { background: #2f5a45; }

.theme-toggle {
  display: grid; place-items: center; width: 36px; height: 36px;
  border-radius: 50%; border: 1px solid rgba(0,0,0,.12);
  background: transparent; color: inherit; cursor: pointer;
}
.theme-toggle:hover { background: rgba(0,0,0,.06); }
html[data-theme="dark"] .theme-toggle { border-color: var(--d-border); background: var(--d-surface2); color: var(--d-text); }
html[data-theme="dark"] .theme-toggle:hover { background: var(--d-border); }
`;

export default function ThemeToggle() {
  const [dark, setDark] = useState(false);

  // Load the saved choice (or the OS preference the first time)
  useEffect(() => {
    let isDark = false;
    try {
      const saved = localStorage.getItem("greenefx-theme");
      isDark =
        saved === "dark" ||
        (saved === null &&
          window.matchMedia("(prefers-color-scheme: dark)").matches);
    } catch {}
    setDark(isDark);
    document.documentElement.dataset.theme = isDark ? "dark" : "light";
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    try {
      localStorage.setItem("greenefx-theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <>
      <style>{DARK_CSS}</style>
      <button
        type="button"
        className="theme-toggle"
        onClick={toggle}
        aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
        title={dark ? "Light mode" : "Dark mode"}
      >
        {dark ? <Sun size={17} /> : <Moon size={17} />}
      </button>
    </>
  );
}
