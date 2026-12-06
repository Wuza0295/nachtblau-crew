import { useQuery } from "@tanstack/react-query";
import {
  GAMERPOWER_GIVEAWAYS,
  type FreeGame,
  type GameFilter,
  type NewsArticle,
  type NewsCategory,
  fallbackGames,
  fallbackNews,
  filterActiveGames,
  filterCurrentArticles,
  filterGames,
  mapGamerPowerPayload,
} from "@shared/publicFeeds";
import { publicSnapshot } from "@/data/publicFeeds";

function cleanFilter(filter: GameFilter): GameFilter {
  return {
    platform: filter.platform || undefined,
    type: filter.type || undefined,
  };
}

export async function loadPublicGames(filter: GameFilter): Promise<FreeGame[]> {
  const normalized = cleanFilter(filter);
  try {
    const url = new URL(GAMERPOWER_GIVEAWAYS);
    url.searchParams.set("sort-by", "date");
    if (normalized.platform) url.searchParams.set("platform", normalized.platform);
    if (normalized.type) url.searchParams.set("type", normalized.type);
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(String(response.status));
    if (response.status === 201) return [];
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) throw new Error("Invalid GamerPower response");
    return filterActiveGames(filterGames(mapGamerPowerPayload(payload), normalized)).slice(0, 20);
  } catch {
    // Wenn GamerPower nicht erreichbar ist, bleibt nur ein aktueller Snapshot.
  }
  return fallbackGames(publicSnapshot.games, normalized).slice(0, 20);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

const NEWS_API_CATEGORIES: Record<Exclude<NewsCategory, "all">, string[]> = {
  pc: ["pc"],
  konsolen: ["console", "konsolen"],
  gaming: ["general", "gaming"],
  steam: ["steam"],
};

function mapNewsPayload(payload: unknown[], category: NewsCategory): NewsArticle[] {
  return payload.flatMap((entry: unknown) => {
    if (!entry || typeof entry !== "object") return [];
    const item = entry as Record<string, unknown>;
    const apiCategory = asString(item.category).trim().toLowerCase();
    if (category !== "all" && !NEWS_API_CATEGORIES[category].includes(apiCategory)) return [];
    const title = asString(item.title).trim();
    const link = asString(item.link).trim();
    const pubDate = asString(item.published ?? item.pubDate).trim();
    if (!title || !link.startsWith("https://") || !pubDate) return [];
    return [{
      id: link,
      title,
      link,
      description: asString(item.summary ?? item.description).trim().slice(0, 200),
      pubDate,
      image: asString(item.image),
      source: asString(item.source) || "Gaming News",
    }];
  });
}

export function snapshotNews(category: NewsCategory): NewsArticle[] {
  return fallbackNews(publicSnapshot.news[category] ?? []);
}

export async function loadPublicNews(category: NewsCategory, limit: number): Promise<NewsArticle[]> {
  try {
    const response = await fetch("/api/news.php", {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(String(response.status));
    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) throw new Error("Invalid news response");
    const articles = filterCurrentArticles(mapNewsPayload(payload, category));
    const unique = new Map<string, NewsArticle>();
    for (const article of articles) {
      if (!unique.has(article.link)) unique.set(article.link, article);
    }
    return Array.from(unique.values()).slice(0, limit);
  } catch {
    // Bei einem Ausfall wird nur ein noch frischer Build-Schnappschuss verwendet.
  }
  return snapshotNews(category).slice(0, limit);
}

export function useFreeGames(filter: GameFilter) {
  const normalized = cleanFilter(filter);
  const query = useQuery({
    queryKey: ["public-games", normalized.platform ?? "", normalized.type ?? ""],
    queryFn: () => loadPublicGames(normalized),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  const games = filterActiveGames(query.data ?? fallbackGames(publicSnapshot.games, normalized)).slice(0, 20);
  return {
    games,
    isLoading: games.length === 0 && query.isLoading,
    isFetching: query.isFetching,
    refetch: () => {
      void query.refetch();
    },
  };
}

export function useNewsFeed(category: NewsCategory, limit: number) {
  const query = useQuery({
    queryKey: ["public-news", category, limit],
    queryFn: () => loadPublicNews(category, limit),
    staleTime: 5 * 60_000,
    retry: 1,
  });
  const articles = filterCurrentArticles(query.data ?? snapshotNews(category)).slice(0, limit);
  return {
    articles,
    isLoading: articles.length === 0 && query.isLoading,
    isFetching: query.isFetching,
    refetch: () => {
      void query.refetch();
    },
  };
}
