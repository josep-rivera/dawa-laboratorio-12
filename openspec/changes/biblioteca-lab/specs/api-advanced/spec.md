# API Advanced Specification

## Purpose

Define advanced API endpoints: book search with pagination/sort/filter and author statistics aggregations.

## Requirements

### Requirement: Book Search with Pagination

The system MUST provide a search endpoint that supports text search, genre filtering, sorting, and pagination.

#### Scenario: Full-text search by title (GET /api/books/search?q=war)

- GIVEN books exist with titles containing "war" (e.g., "War and Peace")
- WHEN GET /api/books/search?q=war is called
- THEN it MUST return books whose title matches the query (case-insensitive, partial match)

#### Scenario: Search with genre filter (GET /api/books/search?q=the&genre=Fiction)

- GIVEN books exist matching both criteria
- WHEN GET /api/books/search?q=the&genre=Fiction is called
- THEN it MUST return only Fiction books whose title contains "the"

#### Scenario: Pagination (GET /api/books/search?limit=5&offset=0)

- GIVEN 12 books match the search criteria
- WHEN GET /api/books/search?limit=5&offset=0 is called
- THEN it MUST return exactly 5 books and include `total` count in the response

#### Scenario: Pagination — second page (GET /api/books/search?limit=5&offset=5)

- GIVEN 12 books match the search criteria
- WHEN GET /api/books/search?limit=5&offset=5 is called
- THEN it MUST return books 6-10 (the next 5 results)

#### Scenario: Sorting by field (GET /api/books/search?sortBy=publishedYear&sortOrder=desc)

- GIVEN books exist with different published years
- WHEN GET /api/books/search?sortBy=publishedYear&sortOrder=desc is called
- THEN results MUST be ordered by publishedYear descending (newest first)

#### Scenario: Default pagination values

- GIVEN no limit or offset is provided
- WHEN GET /api/books/search is called
- THEN it MUST use default limit=10 and offset=0

#### Scenario: Search with no results

- GIVEN no books match the query "xyznonexistent"
- WHEN GET /api/books/search?q=xyznonexistent is called
- THEN it MUST return 200 with `data: []` and `total: 0`

### Requirement: Author Statistics

The system MUST provide aggregated statistics for authors including book count, average publication year, and genre distribution.

#### Scenario: Get author stats (GET /api/authors/[id]/stats)

- GIVEN author id=1 has 3 books published in years 2000, 2010, 2020
- WHEN GET /api/authors/1/stats is called
- THEN it MUST return 200 with: `{ bookCount: 3, avgPublishedYear: 2010, genres: { "Fiction": 1, "Science": 2 } }`

#### Scenario: Author stats — no books

- GIVEN author id=2 has no books
- WHEN GET /api/authors/2/stats is called
- THEN it MUST return 200 with: `{ bookCount: 0, avgPublishedYear: null, genres: {} }`

#### Scenario: Author stats — not found

- GIVEN no author exists with id=999
- WHEN GET /api/authors/999/stats is called
- THEN it MUST return 404

#### Scenario: Stats response structure

- GIVEN any author with books exists
- WHEN GET /api/authors/[id]/stats is called
- THEN the response MUST contain: `bookCount` (Int), `avgPublishedYear` (Float|null), `genres` (Object mapping genre name to count)

## Acceptance Criteria

- Search endpoint supports `q`, `genre`, `limit`, `offset`, `sortBy`, `sortOrder` query params
- Search returns `{ data: Book[], total: number }` envelope
- Default pagination: limit=10, offset=0
- Sort defaults to `publishedYear` ascending if not specified
- Stats endpoint returns bookCount, avgPublishedYear, genre distribution
- All endpoints handle empty results gracefully (200 with empty data)
- Invalid sort fields return 400
