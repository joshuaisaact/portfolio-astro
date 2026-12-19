import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { getCollection } from "astro:content";

export const GET: APIRoute = async ({ site }) => {
  const posts = await getCollection("blog");
  const items = posts
    .map(({ id, data }) => ({
      title: data.title,
      description: data.excerpt,
      pubDate: new Date(data.date),
      link: data.external_url ?? `/blog/${id}`,
    }))
    .sort((a, b) => b.pubDate.getTime() - a.pubDate.getTime());

  return rss({
    title: "Josh Tuddenham",
    description: "Writing on AI agents, retrieval, evals and systems programming.",
    site: new URL("/blog", site),
    trailingSlash: false,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: `<language>en-GB</language>
      <atom:link href="${new URL("/rss.xml", site)}" rel="self" type="application/rss+xml" />`,
    items,
  });
};
