import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"
import RtdMasthead from "./quartz/components/RtdMasthead"

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [RtdMasthead()],
  afterBody: [],
  footer: Component.Footer({
    links: {
      GameCult: "https://gamecult.org",
      Projects: "https://gamecult.org/Projects/",
      Forge: "https://eureka.gamecult.org/forge/GameCult/RustToDust",
      "Site Repo": "https://eureka.gamecult.org/forge/GameCult/rtd-site",
    },
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.ArticleTitle(),
      condition: (page) => page.fileData.slug !== "index",
    }),
  ],
  afterBody: [],
  left: [],
  right: [
    Component.ConditionalRender({
      component: Component.TableOfContents(),
      condition: (page) =>
        Boolean(
          page.fileData.slug?.startsWith("Architecture/") || page.fileData.slug?.startsWith("Lore/"),
        ),
    }),
  ],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.ArticleTitle()],
  left: [],
  right: [],
}
