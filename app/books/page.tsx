"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";

interface Author {
  id: string;
  name: string;
}

interface Book {
  id: string;
  title: string;
  genre: string;
  publishedYear: number;
  pages: number;
  authorId: string;
  author: Author;
  createdAt: string;
}

interface SearchResponse {
  books: Book[];
  total: number;
  pages: number;
  page: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export default function BooksPage() {
  const [data, setData] = useState<SearchResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [genres, setGenres] = useState<string[]>([]);

  // Filters
  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);

  // Create form
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newBook, setNewBook] = useState({
    title: "",
    genre: "",
    publishedYear: "",
    pages: "",
    authorId: "",
  });

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch authors on mount
  useEffect(() => {
    fetch("/api/authors")
      .then((r) => r.json())
      .then(setAuthors)
      .catch(console.error);
  }, []);

  // Fetch books
  const fetchBooks = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (genre) params.set("genre", genre);
    if (authorName) params.set("authorName", authorName);
    params.set("page", String(page));
    params.set("limit", "10");
    params.set("sortBy", sortBy);
    params.set("order", order);

    try {
      const res = await fetch(`/api/books/search?${params}`);
      const json: SearchResponse = await res.json();
      setData(json);
      // Collect genres from current results for filter dropdown
      setGenres((prev) => {
        const s = new Set(prev);
        json.books.forEach((b) => s.add(b.genre));
        return [...s].sort();
      });
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, [search, genre, authorName, page, sortBy, order]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchBooks();
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [fetchBooks]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [search, genre, authorName, sortBy, order]);

  // Create book
  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/books", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newBook,
          publishedYear: Number(newBook.publishedYear),
          pages: Number(newBook.pages),
        }),
      });
      if (res.ok) {
        setNewBook({ title: "", genre: "", publishedYear: "", pages: "", authorId: "" });
        setShowCreate(false);
        fetchBooks();
      }
    } finally {
      setCreating(false);
    }
  }

  // Delete book
  async function handleDelete(id: string) {
    await fetch(`/api/books/${id}`, { method: "DELETE" });
    fetchBooks();
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Nav */}
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            📚 Biblioteca — Books
          </h1>
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
          >
            ← Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Create Form Toggle */}
        <div className="mb-6">
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            {showCreate ? "Cancel" : "+ New Book"}
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreate}
            className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
          >
            <input
              placeholder="Title"
              required
              value={newBook.title}
              onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              placeholder="Genre"
              required
              value={newBook.genre}
              onChange={(e) => setNewBook({ ...newBook, genre: e.target.value })}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              placeholder="Published Year"
              type="number"
              required
              value={newBook.publishedYear}
              onChange={(e) => setNewBook({ ...newBook, publishedYear: e.target.value })}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              placeholder="Pages"
              type="number"
              required
              value={newBook.pages}
              onChange={(e) => setNewBook({ ...newBook, pages: e.target.value })}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              required
              value={newBook.authorId}
              onChange={(e) => setNewBook({ ...newBook, authorId: e.target.value })}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select Author</option>
              {authors.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={creating}
              className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
            >
              {creating ? "Creating..." : "Create Book"}
            </button>
          </form>
        )}

        {/* Filters */}
        <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            placeholder="Search by title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Genres</option>
            {genres.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
          <input
            placeholder="Filter by author..."
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="createdAt">Created</option>
              <option value="title">Title</option>
              <option value="publishedYear">Year</option>
            </select>
            <button
              onClick={() => setOrder(order === "asc" ? "desc" : "asc")}
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-gray-700"
              title="Toggle sort order"
            >
              {order === "asc" ? "↑" : "↓"}
            </button>
          </div>
        </div>

        {/* Results info */}
        {data && (
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            {data.total} result{data.total !== 1 ? "s" : ""} — Page {data.page} of{" "}
            {data.pages || 1}
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-r-transparent" />
            <p className="mt-2 text-sm text-gray-500">Loading...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && data && data.books.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">No books found.</p>
          </div>
        )}

        {/* Book list */}
        {!loading && data && data.books.length > 0 && (
          <div className="grid gap-4">
            {data.books.map((book) => (
              <div
                key={book.id}
                className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {book.title}
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    by {book.author.name} · {book.genre} · {book.publishedYear} ·{" "}
                    {book.pages} pages
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleDelete(book.id)}
                    className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && data.pages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!data.hasPrevPage}
              className="rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40"
            >
              ← Previous
            </button>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Page {data.page} / {data.pages}
            </span>
            <button
              onClick={() => setPage((p) => p + 1)}
              disabled={!data.hasNextPage}
              className="rounded-md border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-40"
            >
              Next →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
