import React, {Suspense, lazy, useCallback, useEffect, useState} from "react";
import ThemeSwitcher from "./components/ThemeSwitcher.jsx";

export const THEMES = [
  {id: "terminal", label: "Terminal"},
  {id: "motion", label: "Motion"}
];

const DEFAULT_THEME = "terminal";

// Each theme is its own chunk, so a visit only downloads the one it shows.
const loaders = {
  terminal: lazy(() => import("./themes/terminal/TerminalTheme.jsx")),
  motion: lazy(() => import("./themes/motion/MotionTheme.jsx"))
};

// The Motion hero portrait is its LCP image; start fetching it alongside the
// theme chunk instead of after it.
const PRELOAD_IMAGE = {motion: "/img/avatar.webp"};

function preloadThemeImage(theme) {
  const href = PRELOAD_IMAGE[theme];
  if (!href || document.querySelector(`link[rel="preload"][href="${href}"]`))
    return;
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "image";
  link.href = href;
  link.setAttribute("fetchpriority", "high");
  document.head.appendChild(link);
}

function pickInitialTheme() {
  const requested = new URLSearchParams(window.location.search).get("theme");
  const theme = loaders[requested] ? requested : DEFAULT_THEME;
  preloadThemeImage(theme);
  return theme;
}

export default function App() {
  const [theme, setTheme] = useState(pickInitialTheme);

  const changeTheme = useCallback(next => {
    if (!loaders[next]) return;
    const url = new URL(window.location.href);
    if (next === DEFAULT_THEME) url.searchParams.delete("theme");
    else url.searchParams.set("theme", next);
    window.history.replaceState(null, "", url);
    setTheme(next);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const Theme = loaders[theme];
  return (
    <>
      <Suspense fallback={<div className="theme-loading">loading…</div>}>
        <Theme onThemeChange={changeTheme} />
      </Suspense>
      <ThemeSwitcher themes={THEMES} current={theme} onChange={changeTheme} />
    </>
  );
}
