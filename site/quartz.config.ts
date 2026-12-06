import { Fragment, h } from "preact"
import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"
import { QuartzEmitterPlugin } from "./quartz/plugins/types"

const RtdMeta: QuartzEmitterPlugin = () => ({
  name: "RtdMeta",
  async *emit() {},
  async *partialEmit() {},
  externalResources: () => ({
    additionalHead: [
      () =>
        h(Fragment, {}, [
          h("meta", { name: "theme-color", content: "#0E1114" }),
          h("meta", { name: "twitter:card", content: "summary_large_image" }),
        ]),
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
        title: "Monaspace Krypton",
        header: "Monaspace Krypton",
        body: "system-ui",
        code: "Monaspace Krypton",
      },
      colors: {
        lightMode: {
          light: "#0E1114",
          lightgray: "#1D252E",
          gray: "#6E7D8C",
          darkgray: "#C9D3DC",
          dark: "#EBF0F5",
          secondary: "#E09838",
          tertiary: "#38C4D4",
          highlight: "rgba(56, 196, 212, 0.12)",
          textHighlight: "#E0983844",
        },
        darkMode: {
          light: "#0E1114",
          lightgray: "#1D252E",
          gray: "#6E7D8C",
          darkgray: "#C9D3DC",
          dark: "#EBF0F5",
          secondary: "#E09838",
          tertiary: "#38C4D4",
          highlight: "rgba(56, 196, 212, 0.12)",
          textHighlight: "#E0983844",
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
