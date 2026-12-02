export async function searchHackerNews(query) {
  const params = new URLSearchParams({
    query,
    tags: "story",
    hitsPerPage: "10",
  });

  const res = await fetch(`https://hn.algolia.com/api/v1/search?${params}`);
  if (!res.ok) throw new Error("Hacker News request failed");

  const data = await res.json();
  return data.hits.map((hit) => ({
    id: hit.objectID,
    title: hit.title ?? "Untitled",
    url: hit.url ?? `https://news.ycombinator.com/item?id=${hit.objectID}`,
    snippet: `${hit.points ?? 0} points · ${hit.num_comments ?? 0} comments`,
    source: "hackernews",
  }));
}