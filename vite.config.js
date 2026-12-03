import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import seoPlugin from "./seo/seoPlugin.js";
import themePreload from "./seo/themePreload.js";

export default defineConfig({
  plugins: [react(), seoPlugin(), themePreload()],
  base: "/"
});
