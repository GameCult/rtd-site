import { h } from "preact"
import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"
import { QuartzEmitterPlugin } from "./quartz/plugins/types"

const RtdMeta: QuartzEmitterPlugin = () => ({
  name: "RtdMeta",
  async *emit() {},
  async *partialEmit() {},
  externalResources: () => ({
    additionalHead: [
      () => h("meta", { name: "theme-color", content: "#0D100D" }),
      () => h("script", { src: "/static/sion-hud.js", defer: true }),
    ],
  }),
})

const config: QuartzConfig = {
  configuration: {
    pageTitle: "RUST TO DUST",
    pageTitleSuffix: " - Rust to Dust",
    enableSPA: false,
    enablePopovers: false,
    analytics: null,
    locale: "en-US",
    baseUrl: "rtd.gamecult.org",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "local",
      cdnCaching: false,
      typography: {
        title: "JetBrains Mono",
        header: "JetBrains Mono",
        body: "JetBrains Mono",
        code: "Monaspace Krypton",
      },
      colors: {
        lightMode: {
          light: "#0d100d",
          lightgray: "#3e4638",
          gray: "#989487",
          darkgray: "#e4dfd2",
          dark: "#e4dfd2",
          secondary: "#9bb06a",
          tertiary: "#44d9e8",
          highlight: "rgba(155, 176, 106, 0.12)",
          textHighlight: "#e08a4a44",
        },
        darkMode: {
          light: "#0d100d",
          lightgray: "#3e4638",
          gray: "#989487",
          darkgray: "#e4dfd2",
          dark: "#e4dfd2",
          secondary: "#9bb06a",
          tertiary: "#44d9e8",
          highlight: "rgba(155, 176, 106, 0.12)",
          textHighlight: "#e08a4a44",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({ priority: ["frontmatter", "git", "filesystem"] }),
      Plugin.SyntaxHighlighting({
        theme: { light: "github-dark", dark: "github-dark" },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: true }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.ContentIndex({ enableSiteMap: true, enableRSS: true }),
      Plugin.Assets(),
      Plugin.Static(),
      RtdMeta(),
      Plugin.NotFoundPage(),
      Plugin.CustomOgImages(),
    ],
  },
}

export default config
