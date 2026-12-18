// @ts-check
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import mdx from "@astrojs/mdx";

import sitemap from "@astrojs/sitemap";

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://joshtuddenham.dev",
  integrations: [
    {
      name: "local-prototypes",
      hooks: {
        "astro:config:setup"({ command, injectRoute }) {
          if (command === "dev") {
            injectRoute({ pattern: "/prototypes", entrypoint: "./src/prototypes/index.astro" });
          }
        },
      },
    },
    mdx({
      syntaxHighlight: "shiki",
      shikiConfig: {
        theme: "github-dark",
        wrap: true,
      },
    }),
    sitemap(),
    react(),
  ],
  build: {
    inlineStylesheets: "always",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
