import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE } from "../shared/site";

const publicDir = resolve(process.cwd(), "client/public");

describe("public SEO files", () => {
  it("points crawlers at the Crew sitemap, not the protected main site", () => {
    const robots = readFileSync(resolve(publicDir, "robots.txt"), "utf8");

    expect(robots).toContain(`Sitemap: ${SITE.url}/sitemap.xml`);
    expect(robots).not.toContain("nacht-blau.de");
  });

  it("lists only confirmed public Crew routes", () => {
    const sitemap = readFileSync(resolve(publicDir, "sitemap.xml"), "utf8");
    const publicPaths = ["/", "/free-games", "/news", "/forum", "/portal", "/ueber-uns"];

    for (const path of publicPaths) {
      expect(sitemap).toContain(`<loc>${SITE.url}${path}</loc>`);
    }
    expect(sitemap).not.toContain("nacht-blau.de");
  });

  it("uses the Crew URL in the HTML social and canonical metadata", () => {
    const html = readFileSync(resolve(process.cwd(), "client/index.html"), "utf8");

    expect(html).toContain(`<link rel="canonical" href="${SITE.url}/" />`);
    expect(html).toContain(`<meta property="og:url" content="${SITE.url}/" />`);
  });
});
