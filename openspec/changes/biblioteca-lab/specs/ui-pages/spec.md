# UI Pages Specification

## Purpose

Define the interactive UI pages: Dashboard (author management + stats), Book Search, and Author Detail.

## Requirements

### Requirement: Dashboard Page

The system MUST provide a dashboard at `/` displaying the author list with CRUD controls and statistics.

#### Scenario: Dashboard renders author list

- GIVEN authors exist in the database
- WHEN the user visits `/`
- THEN it MUST display a list of all authors with name and book count

#### Scenario: Dashboard — empty state

- GIVEN no authors exist
- WHEN the user visits `/`
- THEN it MUST display a message indicating no authors exist and a button to add one

#### Scenario: Create author from dashboard

- GIVEN the user is on the dashboard
- WHEN the user fills the name field and clicks "Add Author"
- THEN the author MUST be created via POST /api/authors and the list MUST update

#### Scenario: Create author — validation

- GIVEN the user is on the dashboard
- WHEN the user clicks "Add Author" with an empty name field
- THEN it MUST show an inline error and NOT call the API

#### Scenario: Edit author from dashboard

- GIVEN the user is on the dashboard
- WHEN the user clicks "Edit" on an author, modifies the name, and saves
- THEN the author MUST be updated via PUT /api/authors/[id] and the list MUST reflect the change

#### Scenario: Delete author from dashboard

- GIVEN the user is on the dashboard
- WHEN the user clicks "Delete" on an author and confirms
- THEN the author MUST be deleted via DELETE /api/authors/[id] and removed from the list

### Requirement: Book Search Page

The system MUST provide a book search page at `/books` with real-time filtering, genre selection, and pagination.

#### Scenario: Book search renders with search input

- GIVEN books exist in the database
- WHEN the user visits `/books`
- THEN it MUST display a search input, genre dropdown, and a list of books

#### Scenario: Real-time text search

- GIVEN the user is on the book search page
- WHEN the user types in the search input
- THEN after 300ms debounce, it MUST call GET /api/books/search?q={query} and update results

#### Scenario: Genre filter

- GIVEN the user is on the book search page
- WHEN the user selects a genre from the dropdown
- THEN it MUST filter results by that genre via the search API

#### Scenario: Pagination controls

- GIVEN more than 10 books match the current search
- WHEN the user views the results
- THEN it MUST display pagination controls (page numbers or prev/next buttons)

#### Scenario: Navigate to next page

- GIVEN the user is on page 1 of search results
- WHEN the user clicks "Next"
- THEN it MUST load page 2 results via GET /api/books/search?offset=10

### Requirement: Author Detail Page

The system MUST provide an author detail page at `/authors/[id]` showing author info, stats, and their books.

#### Scenario: Author detail renders info and books

- GIVEN author id=1 exists with 3 books
- WHEN the user visits `/authors/1`
- THEN it MUST display the author's name, bio, stats (book count, avg year, genres), and a list of their books

#### Scenario: Author detail — not found

- GIVEN no author exists with id=999
- WHEN the user visits `/authors/999`
- THEN it MUST display a "Author not found" message with a link back to the dashboard

#### Scenario: Author detail — navigate to book

- GIVEN the user is viewing an author's detail page
- WHEN the user clicks on a book title
- THEN it MUST navigate to the book search page with that book highlighted or filtered

## Acceptance Criteria

- All pages use Next.js App Router with Server Components for data fetching
- Interactive elements (forms, search, pagination) use Client Components
- Search input has 300ms debounce to avoid excessive API calls
- All pages handle loading states (spinner or skeleton)
- All pages handle error states (toast or inline message)
- Empty states display helpful messages with CTAs
- Dashboard CRUD operations update UI without full page reload
- Responsive layout works on mobile and desktop
