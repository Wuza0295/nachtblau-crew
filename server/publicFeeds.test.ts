import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  EMERGENCY_GAMES,
  fallbackGames,
  filterGames,
  filterActiveGames,
  filterCurrentArticles,
  isGiveawayExpiringSoon,
  mapGamerPowerPayload,
  parseRssItems,
  resolveArticles,
  resolveGames,
} from "../shared/publicFeeds";

import { loadPublicGames, loadPublicNews } from "../client/src/lib/publicContent";

afterEach(() => vi.unstubAllGlobals());

const rssFeed = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <item>
      <title><![CDATA[Test Gaming News]]></title>
      <link>https://example.com/news/1</link>
      <description><![CDATA[A test article about gaming.]]></description>
      <pubDate>${new Date().toUTCString()}</pubDate>
    </item>
    <item>
      <title>Damn, This Looks So Good People Don&#8217;t Believe It</title>
      <link>https://example.com/news/2</link>
      <description><![CDATA[<img src="https://example.com/cover.jpg" alt="">Kurztext]]></description>
      <pubDate>${new Date(Date.now() - 60_000).toUTCString()}</pubDate>
    </item>
  </channel>
</rss>`;

describe("öffentliche Feeds", () => {
  it("liest RSS inklusive HTML-Entity und Bild", () => {
    const articles = parseRssItems(rssFeed, "https://kotaku.com/feed");
    expect(articles).toHaveLength(2);
    expect(articles[0]?.title).toBe("Test Gaming News");
    expect(articles[0]?.link).toBe("https://example.com/news/1");
    expect(articles[0]?.source).toBe("Kotaku");
    expect(articles[1]?.title).toContain("Don’t");
    expect(articles[1]?.image).toBe("https://example.com/cover.jpg");
  });

  it("mappt GamerPower und filtert Typ sowie Plattform", () => {
    const games = mapGamerPowerPayload([
      {
        id: 1,
        title: "Steam Spiel",
        worth: "$1",
        thumbnail: "t",
        image: "i",
        description: "Text",
        platforms: "PC, Steam",
        type: "Game",
        end_date: "N/A",
        published_date: "2026-10-08",
        open_giveaway_url: "https://www.gamerpower.com/open/steam",
        gamerpower_url: "https://www.gamerpower.com/steam",
        status: "Active",
        users: 3,
      },
      {
        id: 2,
        title: "Epic Loot",
        platforms: "PC, Epic Games Store",
        type: "Loot",
        open_giveaway_url: "https://www.gamerpower.com/open/loot",
      },
    ]);
    expect(filterGames(games, { type: "game" })).toHaveLength(1);
    expect(filterGames(games, { platform: "epic-games-store" }).map((game) => game.title)).toEqual([
      "Epic Loot",
    ]);
    expect(mapGamerPowerPayload({ status: 0 })).toEqual([]);
  });

  it("bevorzugt tRPC und fällt sonst auf Live-Daten oder den Schnappschuss zurück", () => {
    const trpcGame = { ...EMERGENCY_GAMES[2]!, endDate: "N/A" };
    const liveGame = { ...EMERGENCY_GAMES[1]!, endDate: "N/A" };
    const snapshotGame = { ...EMERGENCY_GAMES[0]!, endDate: "N/A" };
    const live = [liveGame];
    const snapshot = [snapshotGame];
    expect(
      resolveGames({
        trpcReady: true,
        trpcGames: [trpcGame],
        liveGames: live,
        snapshotGames: snapshot,
      })
    ).toEqual([trpcGame]);
    expect(
      resolveGames({
        trpcReady: false,
        trpcGames: [],
        liveGames: live,
        snapshotGames: snapshot,
      })
    ).toEqual([liveGame]);
    expect(
      resolveGames({
        trpcReady: false,
        trpcGames: [],
        snapshotGames: snapshot,
      })
    ).toEqual(snapshot);
    expect(fallbackGames([], {})).toEqual([]);
    expect(fallbackGames([], { platform: "gog" })).toEqual([]);
  });

  it("zeigt News aus dem Fallback, wenn tRPC leer ist", () => {
    const fallback = parseRssItems(rssFeed, "https://www.pcgamer.com/rss/");
    expect(
      resolveArticles({
        trpcReady: false,
        trpcArticles: [],
        fallback,
        limit: 1,
      })
    ).toHaveLength(1);
    expect(
      resolveArticles({
        trpcReady: true,
        trpcArticles: fallback,
        fallback: [],
        limit: 2,
      })
    ).toHaveLength(2);
  });

  it("prüft RSS- und ISO-Datumsgrenzen inklusive ungültiger Kalendertage", () => {
    const now = Date.parse("2026-03-01T12:00:00Z");
    const dates = [
      "2026-02-15 12:00:00",
      "Sun, 01 Mar 2026 14:00:00 +0100",
      "2026-03-01",
      "2026-02-15T11:59:59Z",
      "2026-03-01T13:00:01Z",
      "2026-02-30",
      "",
    ];
    const article = parseRssItems(rssFeed, "https://kotaku.com/feed")[0]!;
    expect(filterCurrentArticles(dates.map((pubDate) => ({ ...article, title: pubDate, pubDate })), now)
      .map(({ title }) => title)).toEqual([dates[1], dates[2], dates[0]]);
  });

  it("prüft Status, Ablauf und das Drei-Tage-Badge mit derselben Zeitbasis", () => {
    const now = Date.parse("2026-03-01T12:00:00Z");
    const make = (endDate: string, status = "Active") => ({ ...EMERGENCY_GAMES[0]!, endDate, status });
    const dateOnly = make("2026-03-01");
    const noDeadline = make("N/A");
    expect(filterActiveGames([
      dateOnly, noDeadline, make("2026-03-01 12:00:00"), make("2026-02-30"),
      make("2026-03-02", "Expired"), make("2026-03-02", ""),
    ], now)).toEqual([dateOnly, noDeadline]);
    expect(isGiveawayExpiringSoon(dateOnly.endDate, now)).toBe(true);
    expect(isGiveawayExpiringSoon("2026-03-04 12:00:00", now)).toBe(true);
    for (const endDate of ["2026-03-04 12:00:01", "2026-03-01 12:00:00", "N/A", "invalid"]) {
      expect(isGiveawayExpiringSoon(endDate, now)).toBe(false);
    }
  });

  it("liest das PHP-Format und filtert Kategorien und veraltete Meldungen vor dem Limit", async () => {
    const published = new Date().toUTCString();
    const item = { title: "Konsole", link: "https://example.com/console", summary: "Kurztext", source: "Feed", category: "console", published };
    const fetch = vi.fn().mockResolvedValue(Response.json([
      { ...item, title: "Alt", link: "https://example.com/old", published: "2020-01-01" },
      { ...item, title: "PC", category: "pc" },
      item,
    ]));
    vi.stubGlobal("fetch", fetch);
    expect(await loadPublicNews("konsolen", 1)).toEqual([{
      id: item.link, title: item.title, link: item.link, description: item.summary,
      pubDate: new Date(published).toISOString(), image: "", source: item.source,
    }]);
    expect(fetch).toHaveBeenCalledWith("/api/news.php", expect.objectContaining({ cache: "no-store" }));
  });

  it("zeigt bei einer erfolgreichen GamerPower-Antwort nur aktive, gültige Einträge", async () => {
    const item = { id: 1, title: "Spiel", status: "Active", end_date: "N/A", platforms: "PC, Steam", type: "Game", open_giveaway_url: "https://www.gamerpower.com/open/test" };
    const fetch = vi.fn()
      .mockResolvedValueOnce(Response.json([
        { ...item, id: 2, end_date: "2020-01-01" },
        { ...item, id: 3, status: "Expired" },
        { ...item, id: 4, platforms: "GOG" },
        item,
      ]))
      .mockResolvedValueOnce(Response.json({ status: 201 }, { status: 201 }));
    vi.stubGlobal("fetch", fetch);
    expect((await loadPublicGames({ platform: "steam" })).map(({ id }) => id)).toEqual([1]);
    expect(await loadPublicGames({})).toEqual([]);
  });

  it("entfernt die roten Fehlerkästen von der Startseite", () => {
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(home).not.toContain("konnten nicht geladen werden");
  });
});
