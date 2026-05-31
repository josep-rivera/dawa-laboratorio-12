import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function createAuthor(formData: FormData) {
  "use server";
  const name = formData.get("name") as string;
  const bio = formData.get("bio") as string;
  if (!name?.trim()) return;
  await prisma.author.create({
    data: { name: name.trim(), bio: bio?.trim() || null },
  });
  revalidatePath("/");
}

async function deleteAuthor(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  if (!id) return;
  await prisma.author.delete({ where: { id } });
  revalidatePath("/");
}

export default async function DashboardPage() {
  const [authors, totalBooks, genres] = await Promise.all([
    prisma.author.findMany({
      include: { _count: { select: { books: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.book.count(),
    prisma.book.findMany({ select: { genre: true }, distinct: ["genre"] }),
  ]);

  const uniqueGenres = genres.map((g) => g.genre);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Nav */}
      <nav className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            📚 Biblioteca
          </h1>
          <Link
            href="/books"
            className="text-sm font-medium text-blue-600 hover:text-blue-800 dark:text-blue-400"
          >
            Search Books →
          </Link>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <StatCard label="Authors" value={authors.length} />
          <StatCard label="Books" value={totalBooks} />
          <StatCard label="Genres" value={uniqueGenres.length} />
        </div>

        {/* Create Author */}
        <section className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-6 mb-8">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Add New Author
          </h2>
          <form action={createAuthor} className="flex flex-col sm:flex-row gap-3">
            <input
              name="name"
              placeholder="Author name"
              required
              className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              name="bio"
              placeholder="Bio (optional)"
              className="flex-1 rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              Add Author
            </button>
          </form>
        </section>

        {/* Authors List */}
        <section>
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Authors
          </h2>
          {authors.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">No authors yet.</p>
          ) : (
            <div className="grid gap-4">
              {authors.map((author) => (
                <div
                  key={author.id}
                  className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {author.name}
                    </h3>
                    {author.bio && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {author.bio}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      {author._count.books} book{author._count.books !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/authors/${author.id}`}
                      className="rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                    >
                      View / Edit
                    </Link>
                    <form action={deleteAuthor}>
                      <input type="hidden" name="id" value={author.id} />
                      <button
                        type="submit"
                        className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900"
                      >
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-800 p-4">
      <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
    </div>
  );
}
