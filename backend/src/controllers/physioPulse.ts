import type { Request, Response } from "express";

type PulseItem = {
  id: string;
  title: string;
  summary: string;
  body: string;
  url: string;
  source: string;
  region: "local" | "abroad" | "global";
  publishedAt?: string;
};

type PulseFact = {
  id: string;
  title: string;
  body: string;
  source: string;
  sourceUrl: string;
};

type PulsePayload = {
  facts: PulseFact[];
  opportunities: PulseItem[];
  news: PulseItem[];
  fetchedAt: string;
};

const FEEDS = [
  {
    kind: "news" as const,
    region: "local" as const,
    url: "https://www.bing.com/news/search?q=physiotherapy+Nigeria&format=rss",
  },
  {
    kind: "news" as const,
    region: "abroad" as const,
    url: "https://www.bing.com/news/search?q=physiotherapy+%22physical+therapy%22&format=rss",
  },
  {
    kind: "news" as const,
    region: "global" as const,
    url: "https://www.bing.com/news/search?q=rehabilitation+physiotherapy&format=rss",
  },
  {
    kind: "opportunities" as const,
    region: "local" as const,
    url: "https://www.bing.com/news/search?q=physiotherapy+training+Nigeria&format=rss",
  },
  {
    kind: "opportunities" as const,
    region: "abroad" as const,
    url: "https://www.bing.com/news/search?q=physical+therapist+hiring&format=rss",
  },
  {
    kind: "opportunities" as const,
    region: "global" as const,
    url: "https://www.bing.com/news/search?q=physiotherapy+scholarship+OR+fellowship&format=rss",
  },
  {
    kind: "opportunities" as const,
    region: "global" as const,
    url: "https://www.bing.com/news/search?q=physiotherapy+postgraduate+training&format=rss",
  },
];

let cache: { at: number; data: PulsePayload } | null = null;
const CACHE_MS = 20 * 60 * 1000;

function decodeXml(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .trim();
}

function tagValue(block: string, tag: string) {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(re);
  return match ? decodeXml(match[1]) : "";
}

function unwrapArticleUrl(rawUrl: string) {
  try {
    const parsed = new URL(rawUrl);
    if (
      parsed.hostname.includes("bing.com") &&
      parsed.pathname.includes("/news/")
    ) {
      const nested = parsed.searchParams.get("url");
      if (nested && /^https?:\/\//i.test(nested)) return nested;
    }
    if (parsed.hostname.includes("news.google.com")) {
      const nested = parsed.searchParams.get("url");
      if (nested && /^https?:\/\//i.test(nested)) return nested;
    }
  } catch {
    /* keep original */
  }
  return rawUrl;
}

function parseRssItems(xml: string, region: PulseItem["region"]): PulseItem[] {
  const items: PulseItem[] = [];
  const chunks = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  for (const chunk of chunks.slice(0, 12)) {
    const titleRaw = tagValue(chunk, "title");
    const rawLink = tagValue(chunk, "link") || tagValue(chunk, "guid");
    const link = unwrapArticleUrl(rawLink);
    const pubDate = tagValue(chunk, "pubDate");
    const sourceTag = tagValue(chunk, "source");
    const description = tagValue(chunk, "description")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!titleRaw || !link || !/^https?:\/\//i.test(link)) continue;
    if (/bing\.com\/news/i.test(link) || /news\.google\.com/i.test(link)) {
      continue;
    }

    const parts = titleRaw.split(/\s+-\s+/);
    const source =
      sourceTag ||
      (parts.length > 1 ? parts[parts.length - 1].trim() : "News source");
    const title =
      parts.length > 1 && !sourceTag
        ? parts.slice(0, -1).join(" - ").trim()
        : titleRaw;
    const body = description || title;

    items.push({
      id: `${region}-${encodeURIComponent(link).replace(/%/g, "").slice(-28)}`,
      title,
      summary: body.slice(0, 180).trim(),
      body,
      url: link,
      source,
      region,
      publishedAt: pubDate || undefined,
    });
  }
  return items;
}

async function fetchFeed(
  url: string,
  region: PulseItem["region"],
): Promise<PulseItem[]> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "application/rss+xml, application/xml, text/xml, */*",
      },
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssItems(xml, region);
  } catch (error) {
    console.error("physioPulse feed error:", url, error);
    return [];
  }
}

function dedupe(items: PulseItem[]) {
  const seen = new Set<string>();
  const out: PulseItem[] = [];
  for (const item of items) {
    const key = item.title.toLowerCase().replace(/\s+/g, " ").slice(0, 80);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

async function buildPayload(): Promise<PulsePayload> {
  const results = await Promise.all(
    FEEDS.map(async (feed) => ({
      kind: feed.kind,
      items: await fetchFeed(feed.url, feed.region),
    })),
  );

  const news = dedupe(
    results.filter((r) => r.kind === "news").flatMap((r) => r.items),
  ).slice(0, 12);

  const opportunities = dedupe(
    results.filter((r) => r.kind === "opportunities").flatMap((r) => r.items),
  ).slice(0, 12);

  return {
    // Facts are not invented — only live feed items are returned.
    facts: [] as PulseFact[],
    opportunities,
    news,
    fetchedAt: new Date().toISOString(),
  };
}

export const getPhysioPulse = async (_req: Request, res: Response) => {
  try {
    if (cache && Date.now() - cache.at < CACHE_MS) {
      return res.json(cache.data);
    }
    const data = await buildPayload();
    cache = { at: Date.now(), data };
    return res.json(data);
  } catch (error) {
    console.error("getPhysioPulse error:", error);
    return res.status(500).json({ message: "Unable to load physio pulse" });
  }
};

const readCache = new Map<
  string,
  { at: number; body: string; title?: string }
>();
const READ_CACHE_MS = 60 * 60 * 1000;
const MIN_GOOD_BODY = 280;

function decodeEntities(value: string) {
  return value
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) =>
      String.fromCharCode(parseInt(h, 16)),
    );
}

function htmlToText(html: string) {
  const text = decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<\/(p|div|h[1-6]|li|br|tr|section|article|blockquote)>/gi, "\n\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .replace(/[ \t]{2,}/g, " ")
      .trim(),
  );

  return text
    .split(/\n+/)
    .map((line) => line.trim())
    .filter((line) => {
      if (!line) return false;
      const lower = line.toLowerCase();
      if (lower.startsWith("log in or create")) return false;
      if (lower.startsWith("sign up")) return false;
      if (lower === "advertisement") return false;
      if (lower.startsWith("subscribe to")) return false;
      return true;
    })
    .join("\n\n");
}

function extractArticleHtml(html: string) {
  const cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<(nav|footer|aside|header|form)[\s\S]*?<\/\1>/gi, " ");

  // Prefer real story paragraphs over related-card <article> widgets.
  const paragraphs = [...cleaned.matchAll(/<p\b[^>]*>[\s\S]*?<\/p>/gi)]
    .map((m) => m[0])
    .filter((block) => {
      const text = htmlToText(block);
      return text.length >= 40;
    });

  if (paragraphs.length >= 2) {
    return paragraphs.slice(0, 60).join("\n");
  }

  const mains = [
    ...cleaned.matchAll(/<main\b[^>]*>[\s\S]*?<\/main>/gi),
  ].map((m) => m[0]);
  if (mains.length) {
    mains.sort(
      (a, b) => htmlToText(b).length - htmlToText(a).length,
    );
    if (htmlToText(mains[0]).length >= MIN_GOOD_BODY) return mains[0];
  }

  const articles = [
    ...cleaned.matchAll(/<article\b[^>]*>[\s\S]*?<\/article>/gi),
  ].map((m) => m[0]);
  if (articles.length) {
    articles.sort(
      (a, b) => htmlToText(b).length - htmlToText(a).length,
    );
    if (htmlToText(articles[0]).length >= MIN_GOOD_BODY) return articles[0];
  }

  return cleaned.match(/<body\b[^>]*>[\s\S]*?<\/body>/i)?.[0] || cleaned;
}

function cleanReaderText(raw: string) {
  return raw
    .replace(/^Title:.*$/m, "")
    .replace(/^URL Source:.*$/m, "")
    .replace(/^Published Time:.*$/m, "")
    .replace(/^Markdown Content:\s*/m, "")
    .replace(/^Warning:.*$/gm, "")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
    .replace(/\[([^\]]*)\]\(([^)]+)\)/g, "$1")
    .replace(/\*{1,2}([^*]+)\*{1,2}/g, "$1")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function isBlockedReaderPayload(text: string) {
  const lower = text.toLowerCase();
  return (
    lower.includes("403 forbidden") ||
    lower.includes("access denied") ||
    lower.includes("captcha") ||
    lower.includes("enable javascript") ||
    text.length < 80
  );
}

async function fetchViaJina(url: string) {
  const res = await fetch(`https://r.jina.ai/${url}`, {
    headers: {
      Accept: "text/plain",
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    },
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) return null;
  const raw = await res.text();
  if (!raw || isBlockedReaderPayload(raw)) return null;

  const titleMatch = raw.match(/^Title:\s*(.+)$/m);
  const title = titleMatch?.[1]?.trim();
  const body = cleanReaderText(raw);
  if (body.length < MIN_GOOD_BODY || isBlockedReaderPayload(body)) return null;
  return { title, body: body.slice(0, 24_000) };
}

async function fetchViaHtml(url: string) {
  const res = await fetch(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      "Cache-Control": "no-cache",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(20_000),
  });
  if (!res.ok) return null;
  const html = await res.text();
  if (!html || html.length < 400) return null;

  const text = htmlToText(extractArticleHtml(html));
  if (text.length < MIN_GOOD_BODY || isBlockedReaderPayload(text)) return null;

  const title =
    html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)?.[1] ||
    html
      .match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
      ?.replace(/\s+/g, " ")
      .trim();

  return {
    title: title ? decodeXml(decodeEntities(title)) : undefined,
    body: text.slice(0, 24_000),
  };
}

export const readPhysioPulseItem = async (req: Request, res: Response) => {
  try {
    const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
    const fallbackTitle =
      typeof req.query.title === "string" ? req.query.title.trim() : "";

    if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) {
      return res.status(400).json({ message: "A valid url is required" });
    }

    const url = unwrapArticleUrl(rawUrl);

    const cached = readCache.get(url);
    if (
      cached &&
      Date.now() - cached.at < READ_CACHE_MS &&
      cached.body.length >= MIN_GOOD_BODY
    ) {
      return res.json({
        url,
        title: cached.title || fallbackTitle || undefined,
        body: cached.body,
        source: "cache",
      });
    }

    let result: { title?: string; body: string } | null = null;

    // Prefer direct HTML extraction first (more reliable than rate-limited readers).
    try {
      result = await fetchViaHtml(url);
    } catch (error) {
      console.error("html reader error:", url, error);
    }

    if (!result || result.body.length < MIN_GOOD_BODY) {
      try {
        const jinaResult = await fetchViaJina(url);
        if (
          jinaResult &&
          jinaResult.body.length > (result?.body.length ?? 0)
        ) {
          result = jinaResult;
        }
      } catch (error) {
        console.error("jina reader error:", url, error);
      }
    }

    const body = result?.body?.trim() ?? "";
    if (body.length < MIN_GOOD_BODY) {
      return res.status(404).json({
        message: "Full article could not be retrieved from the source.",
        url,
        title: result?.title || fallbackTitle || undefined,
      });
    }

    readCache.set(url, {
      at: Date.now(),
      body,
      title: result?.title || fallbackTitle || undefined,
    });

    return res.json({
      url,
      title: result?.title || fallbackTitle || undefined,
      body,
      source: "live",
    });
  } catch (error) {
    console.error("readPhysioPulseItem error:", error);
    return res.status(500).json({ message: "Unable to load full briefing" });
  }
};
