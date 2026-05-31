import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

async function updateAuthor(id: string, formData: FormData) {
  "use server";
  const name = formData.get("name") as string;
  const bio = formData.get("bio") as string;
  if (!name?.trim()) return;
  await prisma.author.update({
    where: { id },
    data: { name: name.trim(), bio: bio?.trim() || null },
  });
  revalidatePath(`/authors/${id}`);
}

async function addBook(authorId: string, formData: FormData) {
  "use server";
  const title = formData.get("title") as string;
  const genre = formData.get("genre") as string;
  const publishedYear = Number(formData.get("publishedYear"));
  const pages = Number(formData.get("pages"));
  if (!title?.trim() || !genre?.trim() || !publishedYear || !pages) return;
  await prisma.book.create({
    data: {
      title: title.trim(),
      genre: genre.trim(),
      publishedYear,
      pages,
      authorId,
    },
  });
  revalidatePath(`/authors/${authorId}`);
}

async function deleteBook(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const authorId = formData.get("authorId") as string;
  if (!id) return;
  await prisma.book.delete({ where: { id } });
  revalidatePath(`/authors/${authorId}`);
}

export default async function AuthorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const author = await prisma.author.findUnique({
    where: { id },
    include: { books: { orderBy: { publishedYear: "desc" } } },
  });

  if (!author) notFound();

  // Compute stats inline
  const books = author.books;
  const totalBooks = books.length;
  const years = books.map((b) => b.publishedYear);
  const firstBookYear = totalBooks > 0 ? Math.min(...years) : null;
  const lastBookYear = totalBooks > 0 ? Math.max(...years) : null;
  const avgPages =
    totalBooks > 0 ? Math.round(books.reduce((s, b) => s + b.pages, 0) / totalBooks) : 0;
  const uniqueGenres = [...new Set(books.map((b) => b.genre))];
  const longestBook =
    totalBooks > 0 ? books.reduce((a, b) => (a.pages >= b.pages ? a : b)) : null;
  const shortestBook =
    totalBooks > 0 ? books.reduce((a, b) => (a.pages <= b.pages ? a : b)) : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            📚 {author.name}
          </h1>
          <Link
            href="/"
            className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
          >
            ← Dashboard
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        {/* Author Info + Edit */}
        <section className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Edit Author
          </h2>
          <form action={updateAuthor.bind(null, id)} className="flex flex-col sm:flex-row gap-3">
            <input
              name="name"
              defaultValue={author.name}
              required
              className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="bio"
              defaultValue={author.bio || ""}
              placeholder="Bio (optional)"
              className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Save
            </button>
          </form>
        </section>

        {/* Stats */}
        <section className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Statistics
          </h2>
          {totalBooks === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">
              No books yet. Add one below.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatBlock label="Total Books" value={totalBooks} />
              <StatBlock label="Avg Pages" value={avgPages} />
              <StatBlock label="First Published" value={firstBookYear ?? "—"} />
              <StatBlock label="Last Published" value={lastBookYear ?? "—"} />
            </div>
          )}
          {uniqueGenres.length > 0 && (
            <div className="mt-4">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Genres:</p>
              <div className="flex flex-wrap gap-2">
                {uniqueGenres.map((g) => (
                  <span
                    key={g}
                    className="inline-block rounded-full bg-blue-100 dark:bg-blue-900 px-3 py-1 text-xs font-medium text-blue-800 dark:text-blue-200"
                  >
                    {g}
                  </span>
                ))}
              </div>
            </div>
          )}
          {longestBook && shortestBook && totalBooks > 1 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <p className="text-gray-600 dark:text-gray-400">
                📖 Longest: <strong>{longestBook.title}</strong> ({longestBook.pages} pages)
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                📕 Shortest: <strong>{shortestBook.title}</strong> ({shortestBook.pages} pages)
              </p>
            </div>
          )}
        </section>

        {/* Add Book */}
        <section className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Add New Book for {author.name}
          </h2>
          <form
            action={addBook.bind(null, id)}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <input
              name="title"
              placeholder="Title"
              required
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="genre"
              placeholder="Genre"
              required
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="publishedYear"
              placeholder="Year"
              type="number"
              required
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="pages"
              placeholder="Pages"
              type="number"
              required
              className="rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="sm:col-span-2 lg:col-span-4">
              <button
                type="submit"
                className="rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700"
              >
                Add Book
              </button>
            </div>
          </form>
        </section>

        {/* Books List */}
        <section>
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Books by {author.name}
          </h2>
          {books.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No books yet.</p>
          ) : (
            <div className="grid gap-4">
              {books.map((book) => (
                <div
                  key={book.id}
                  className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {book.title}
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {book.genre} · {book.publishedYear} · {book.pages} pages
                    </p>
                  </div>
                  <form action={deleteBook}>
                    <input type="hidden" name="id" value={book.id} />
                    <input type="hidden" name="authorId" value={id} />
                    <button
                      type="submit"
                      className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900"
                    >
                      Delete
                    </button>
                  </form>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: number | string }) {
  return (
    <div>
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}
