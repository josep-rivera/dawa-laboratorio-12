# API CRUD Specification

## Purpose

Define basic CRUD API routes for Authors and Books using Next.js App Router API route handlers.

## Requirements

### Requirement: Authors CRUD

The system MUST provide RESTful endpoints for full CRUD operations on authors.

#### Scenario: Create author (POST /api/authors)

- GIVEN a valid JSON body with `name` field
- WHEN POST /api/authors is called
- THEN it MUST return 201 with the created author object including generated `id`

#### Scenario: Create author — missing name (POST /api/authors)

- GIVEN a request body without `name` field
- WHEN POST /api/authors is called
- THEN it MUST return 400 with an error message

#### Scenario: List all authors (GET /api/authors)

- GIVEN authors exist in the database
- WHEN GET /api/authors is called
- THEN it MUST return 200 with a JSON array of all authors, each including `id`, `name`, `bio`, `createdAt`

#### Scenario: Get author by ID (GET /api/authors/[id])

- GIVEN an author exists with id=1
- WHEN GET /api/authors/1 is called
- THEN it MUST return 200 with the author object

#### Scenario: Get author — not found (GET /api/authors/[id])

- GIVEN no author exists with id=999
- WHEN GET /api/authors/999 is called
- THEN it MUST return 404 with an error message

#### Scenario: Update author (PUT /api/authors/[id])

- GIVEN an author exists with id=1
- WHEN PUT /api/authors/1 is called with `{ "name": "Updated Name" }`
- THEN it MUST return 200 with the updated author object

#### Scenario: Delete author (DELETE /api/authors/[id])

- GIVEN an author exists with id=1
- WHEN DELETE /api/authors/1 is called
- THEN it MUST return 200 with the deleted author object and the author MUST be removed from the database

#### Scenario: Delete author — cascades books

- GIVEN an author with id=1 has 2 books
- WHEN DELETE /api/authors/1 is called
- THEN the author AND both books MUST be deleted (cascade)

### Requirement: Books CRUD

The system MUST provide RESTful endpoints for full CRUD operations on books, with genre filtering on list.

#### Scenario: Create book (POST /api/books)

- GIVEN a valid JSON body with `title`, `genre`, `publishedYear`, `authorId`
- WHEN POST /api/books is called
- THEN it MUST return 201 with the created book object

#### Scenario: Create book — missing required field (POST /api/books)

- GIVEN a request body missing `title`
- WHEN POST /api/books is called
- THEN it MUST return 400 with an error message

#### Scenario: Create book — invalid author (POST /api/books)

- GIVEN `authorId` references a non-existent author
- WHEN POST /api/books is called
- THEN it MUST return 400 or 404 with an error message

#### Scenario: List all books (GET /api/books)

- GIVEN books exist in the database
- WHEN GET /api/books is called
- THEN it MUST return 200 with a JSON array of all books

#### Scenario: List books with genre filter (GET /api/books?genre=Fiction)

- GIVEN books exist with various genres
- WHEN GET /api/books?genre=Fiction is called
- THEN it MUST return only books where genre equals "Fiction" (case-insensitive)

#### Scenario: Get book by ID (GET /api/books/[id])

- GIVEN a book exists with id=1
- WHEN GET /api/books/1 is called
- THEN it MUST return 200 with the book object including related `author` data

#### Scenario: Get book — not found (GET /api/books/[id])

- GIVEN no book exists with id=999
- WHEN GET /api/books/999 is called
- THEN it MUST return 404

#### Scenario: Update book (PUT /api/books/[id])

- GIVEN a book exists with id=1
- WHEN PUT /api/books/1 is called with `{ "title": "New Title" }`
- THEN it MUST return 200 with the updated book

#### Scenario: Delete book (DELETE /api/books/[id])

- GIVEN a book exists with id=1
- WHEN DELETE /api/books/1 is called
- THEN it MUST return 200 with the deleted book object

### Requirement: Author's Books Endpoint

The system MUST provide an endpoint to list all books by a specific author.

#### Scenario: List books by author (GET /api/authors/[id]/books)

- GIVEN author id=1 has 3 books
- WHEN GET /api/authors/1/books is called
- THEN it MUST return 200 with an array of exactly 3 books

#### Scenario: List books by author — no books

- GIVEN author id=2 has no books
- WHEN GET /api/authors/2/books is called
- THEN it MUST return 200 with an empty array `[]`

#### Scenario: List books by author — author not found

- GIVEN no author exists with id=999
- WHEN GET /api/authors/999/books is called
- THEN it MUST return 404

## Acceptance Criteria

- All routes use Next.js App Router `route.ts` handlers
- All endpoints return proper HTTP status codes (200, 201, 400, 404)
- All responses are JSON with Content-Type header
- Input validation rejects missing required fields with 400
- Foreign key violations return descriptive error messages
- Author deletion cascades to books per schema
