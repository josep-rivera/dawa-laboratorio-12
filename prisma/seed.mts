import { PrismaClient } from "../app/generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  // Clean existing data
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();

  // Create authors with books
  const author1 = await prisma.author.create({
    data: {
      name: "Gabriel García Márquez",
      bio: "Colombian Nobel Prize-winning author, known for magical realism.",
      books: {
        create: [
          {
            title: "Cien años de soledad",
            genre: "Novela",
            publishedYear: 1967,
            pages: 471,
          },
          {
            title: "El amor en los tiempos del cólera",
            genre: "Novela",
            publishedYear: 1985,
            pages: 368,
          },
          {
            title: "Crónica de una muerte anunciada",
            genre: "Novela",
            publishedYear: 1981,
            pages: 122,
          },
        ],
      },
    },
  });

  const author2 = await prisma.author.create({
    data: {
      name: "Jorge Luis Borges",
      bio: "Argentine short-story writer, essayist, and poet.",
      books: {
        create: [
          {
            title: "Ficciones",
            genre: "Cuento",
            publishedYear: 1944,
            pages: 174,
          },
          {
            title: "El Aleph",
            genre: "Cuento",
            publishedYear: 1949,
            pages: 157,
          },
        ],
      },
    },
  });

  const author3 = await prisma.author.create({
    data: {
      name: "Isabel Allende",
      bio: "Chilean writer whose works sometimes contain elements of magical realism.",
      books: {
        create: [
          {
            title: "La casa de los espíritus",
            genre: "Novela",
            publishedYear: 1982,
            pages: 433,
          },
          {
            title: "Eva Luna",
            genre: "Novela",
            publishedYear: 1987,
            pages: 283,
          },
          {
            title: "Paula",
            genre: "Memorias",
            publishedYear: 1994,
            pages: 369,
          },
        ],
      },
    },
  });

  console.log("Seeded authors:", {
    [author1.name]: 3,
    [author2.name]: 2,
    [author3.name]: 3,
  });
  console.log("Total books: 8");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
