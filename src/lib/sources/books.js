export async function searchBooks(query) {
  const params = new URLSearchParams({ q: query, limit: "10" });

  const res = await fetch(`https://openlibrary.org/search.json?${params}`);
  if (!res.ok) throw new Error("Open Library request failed");

  const data = await res.json();
  return data.docs.map((book) => ({
    id: book.key,
    title: book.title,
    url: `https://openlibrary.org${book.key}`,
    snippet: `${book.author_name?.join(", ") ?? "Unknown author"}${
      book.first_publish_year ? ` · ${book.first_publish_year}` : ""
    }`,
    source: "books",
  }));
}