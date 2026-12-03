// The theme a visit shows is lazy-loaded, so the browser normally finds its
// chunk only after the main script has downloaded and run. On a ?theme=…
// visit, start that theme's JS, CSS and display font in parallel with the
// main script instead. Build only: hashed file names exist only in the bundle.
const THEMES = {
  motion: {
    entry: "MotionTheme.jsx",
    font: "kanit-latin-900-normal",
    image: "img/avatar.webp"
  }
};

export default function themePreload() {
  return {
    name: "portfolio-theme-preload",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, {bundle}) {
        if (!bundle) return html;
        const files = Object.values(bundle);
        const plan = {};
        for (const [theme, {entry, font, image}] of Object.entries(THEMES)) {
          const chunk = files.find(
            f => f.type === "chunk" && f.facadeModuleId?.endsWith(entry)
          );
          if (!chunk) continue;
          const links = [["modulepreload", chunk.fileName]];
          for (const name of chunk.imports) links.push(["modulepreload", name]);
          for (const css of chunk.viteMetadata?.importedCss ?? [])
            links.push(["preload", css, "style"]);
          const fontFile = files.find(
            f =>
              f.type === "asset" &&
              f.fileName.includes(font) &&
              f.fileName.endsWith(".woff2")
          );
          if (fontFile) links.push(["preload", fontFile.fileName, "font"]);
          if (image) links.push(["preload", image, "image"]);
          plan[theme] = links;
        }
        const script = `<script>(function(){var p=${JSON.stringify(
          plan
        )}[new URLSearchParams(location.search).get("theme")];if(!p)return;p.forEach(function(l){var e=document.createElement("link");e.rel=l[0];e.href="/"+l[1];if(l[2]){e.as=l[2];if(l[2]==="font")e.crossOrigin="anonymous";}document.head.appendChild(e);});})();</script>`;
        return html.replace("</head>", `    ${script}\n  </head>`);
      }
    }
  };
}
