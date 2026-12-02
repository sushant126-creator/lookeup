export async function searchWikipedia(query) {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    srlimit: "10",
    format: "json",
    origin: "*", // allows requests from the browser
  });

  const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`);
  if (!res.ok) throw new Error("Wikipedia request failed");

  const data = await res.json();
  return data.query.search.map((item) => ({
    id: String(item.pageid),
    title: item.title,
    url: `https://en.wikipedia.org/?curid=${item.pageid}`,
    snippet: item.snippet.replace(/<[^>]+>/g, ""), // strip HTML tags
    source: "wikipedia",
  }));
}