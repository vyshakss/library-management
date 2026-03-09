# Library Management System - Project Documentation

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Setup Guide](#3-setup-guide)
4. [Architecture Diagram](#4-architecture-diagram)
5. [Project Structure](#5-project-structure)
6. [Application Screenshots](#6-application-screenshots)
7. [Routing & Navigation](#7-routing--navigation)
8. [Components Reference](#8-components-reference)
9. [Services Reference](#9-services-reference)
10. [Models / Interfaces](#10-models--interfaces)
11. [Pipes, Directives & Guards](#11-pipes-directives--guards)
12. [HTTP Interceptors](#12-http-interceptors)
13. [Theming & Styling](#13-theming--styling)
14. [Testing](#14-testing)
15. [Build & Deployment](#15-build--deployment)
16. [Angular Concepts Demonstrated](#16-angular-concepts-demonstrated)

---

## 1. Project Overview

The **Library Management System** is a single-page application built with Angular 21 that allows users to manage a library's book catalog, member registry, and borrowing/returning workflow. It features a responsive Material Design 3 UI, real-time dashboard statistics, transaction history tracking, and a mock REST backend powered by json-server.

### Key Features

- **Book Catalog** -- Browse, search, filter, sort, and paginate books by title, author, genre, and availability
- **Book Management** -- Add, edit, and delete books with ISBN-based cover image auto-generation
- **Member Registry** -- Add, edit, view, and delete library members with membership tracking
- **Borrow/Return Workflow** -- Borrow books with member assignment, 14-day due dates, return with overdue detection
- **Transaction History** -- Full audit trail of all borrow/return transactions with filtering
- **Dashboard** -- Live statistics (total books, available, borrowed, overdue, members, transactions)
- **Authentication** -- Member-ID-based login system with route guards for write operations
- **Column Sorting** -- Sortable table columns for member list (MatSort), dropdown sort for book catalog
- **Server-Side Pagination** -- Books and members use server-side pagination (json-server `_page`/`_limit`) with automatic fallback to client-side when filters are active
- **Responsive Design** -- Mobile-friendly with hamburger menu navigation at 900px breakpoint
- **Offline Resilience** -- Fallback data when the API server is unavailable

---

## 2. Technology Stack

| Layer           | Technology                        | Version  |
|-----------------|-----------------------------------|----------|
| Framework       | Angular (standalone components)   | 21.x     |
| Language        | TypeScript (strict mode)          | 5.9.2    |
| UI Library      | Angular Material (M3 theme)       | 21.x     |
| State           | RxJS BehaviorSubject              | 7.8.x    |
| Mock Backend    | json-server                       | 0.17.4   |
| Testing         | Vitest (via @angular/build)       | 4.0.x    |
| DOM Testing     | jsdom                             | 27.x     |
| Build Tool      | Angular CLI / Vite                | 21.x     |
| Package Manager | npm                               | 11.6.2   |

---

## 3. Setup Guide

### Prerequisites

- **Node.js** >= 20.x
- **npm** >= 10.x
- **Angular CLI** (installed as a dev dependency; no global install required)

### Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd library-management-system

# 2. Install dependencies
npm install
```

### Running the Application

You need **two terminals** -- one for the mock API server and one for the Angular dev server.

**Terminal 1 -- Start the mock API server:**

```bash
npm run server
```

This starts json-server on **port 3001**, watching `db.json` for changes. The API will be available at `http://localhost:3001`.

**Terminal 2 -- Start the Angular dev server:**

```bash
npm start
```

This starts the Angular development server (Vite-based) with a proxy that forwards `/api/*` requests to `http://localhost:3001`. The app will be available at `http://localhost:4200`.

### Demo Login

The application uses a simple member-ID-based login. Use any of these demo member IDs:

| Member ID | Name           |
|-----------|----------------|
| 101       | John Doe       |
| 102       | Jane Smith     |
| 103       | Alice Johnson  |
| 104       | Bob Williams   |

### Running Tests

```bash
# Run all tests (single run)
ng test --no-watch

# Run tests in watch mode
ng test
```

> **Note:** Use `ng test`, not `npx vitest`. The Angular `@angular/build:unit-test` builder properly configures Vitest globals (`describe`, `it`, `expect`).

### Building for Production

```bash
npm run build
```

Output is written to `dist/library-management-system/`. The production build includes tree-shaking, minification, and content hashing.

### Available npm Scripts

| Script         | Command                                         | Description                          |
|----------------|-------------------------------------------------|--------------------------------------|
| `npm start`    | `ng serve --proxy-config proxy.conf.json`       | Dev server with API proxy            |
| `npm run build`| `ng build`                                      | Production build                     |
| `npm run watch`| `ng build --watch --configuration development`  | Dev build in watch mode              |
| `npm test`     | `ng test`                                       | Run unit tests via Vitest            |
| `npm run server`| `json-server --watch db.json --port 3001`      | Start mock REST API on port 3001     |

---

## 4. Architecture Diagram

### High-Level Architecture

```
+------------------------------------------------------------------+
|                        BROWSER (SPA)                              |
|                                                                   |
|  +------------------------------------------------------------+  |
|  |                    Angular Application                      |  |
|  |                                                             |  |
|  |  +------------------+    +-----------------------------+    |  |
|  |  |   App Component  |    |     Angular Router          |    |  |
|  |  |  (root shell)    |    |  14 routes, authGuard       |    |  |
|  |  |  - Header        |    |  lazy: N/A (eager loaded)   |    |  |
|  |  |  - Loading Bar   |    +-----------------------------+    |  |
|  |  |  - Router Outlet |                                       |  |
|  |  +------------------+                                       |  |
|  |                                                             |  |
|  |  +-------------------------------------------------------+ |  |
|  |  |                  COMPONENTS (14)                       | |  |
|  |  |                                                        | |  |
|  |  |  Pages:                    Dialogs:                    | |  |
|  |  |  - HomeComponent           - BorrowBookComponent      | |  |
|  |  |  - BookListComponent       - ConfirmDialogComponent   | |  |
|  |  |  - BookDetailComponent                                | |  |
|  |  |  - AddBookComponent                                   | |  |
|  |  |  - MemberListComponent                                | |  |
|  |  |  - MemberDetailComponent                              | |  |
|  |  |  - AddMemberComponent                                 | |  |
|  |  |  - ReturnBookComponent                                | |  |
|  |  |  - TransactionHistoryComponent                        | |  |
|  |  |  - LoginComponent                                     | |  |
|  |  |  - HeaderComponent                                    | |  |
|  |  +-------------------------------------------------------+ |  |
|  |          |               |               |                  |  |
|  |          v               v               v                  |  |
|  |  +-------------------------------------------------------+ |  |
|  |  |                   SERVICES (5)                         | |  |
|  |  |                                                        | |  |
|  |  |  BookService       MemberService    TransactionService | |  |
|  |  |  (BehaviorSubject) (BehaviorSubject) (BehaviorSubject) | |  |
|  |  |                                                        | |  |
|  |  |  NotificationService (MatSnackBar)                     | |  |
|  |  |  LoadingService     (request counter)                  | |  |
|  |  +-------------------------------------------------------+ |  |
|  |          |                                                  |  |
|  |          v                                                  |  |
|  |  +-------------------------------------------------------+ |  |
|  |  |              HTTP CLIENT + INTERCEPTORS                | |  |
|  |  |                                                        | |  |
|  |  |  loadingInterceptor --> show/hide progress bar         | |  |
|  |  |  errorInterceptor   --> catch errors, show snackbar    | |  |
|  |  +-------------------------------------------------------+ |  |
|  |          |                                                  |  |
|  +----------|--------------------------------------------------+  |
|             |                                                     |
+-------------|-----------------------------------------------------+
              |  HTTP (proxied /api/*)
              v
+------------------------------------------------------------------+
|                     json-server (port 3001)                       |
|                                                                   |
|  db.json:                                                        |
|  +------------------+  +-------------+  +------------------+     |
|  | books (10+)      |  | members (4) |  | transactions     |     |
|  | - id, title,     |  | - id, name, |  | - id, bookId,    |     |
|  |   author, genre, |  |   email,    |  |   memberId,      |     |
|  |   isbn, cover,   |  |   phone,    |  |   bookTitle,     |     |
|  |   isAvailable,   |  |   borrowed  |  |   date, type     |     |
|  |   memberId, due  |  |   Books[]   |  |   (borrow/return)|     |
|  +------------------+  +-------------+  +------------------+     |
+------------------------------------------------------------------+
```

### Data Flow: Borrow a Book

```
User clicks "Borrow"
        |
        v
BookListComponent / BookDetailComponent
        |
        v  opens MatDialog
BorrowBookComponent (select member)
        |
        v  returns memberId
BookService.borrowBook(bookId, memberId)
        |
        +---> HTTP PUT /api/books/:id
        |     (isAvailable=false, memberId, borrowDate, dueDate=+14d)
        |
        v
MemberService.addBorrowedBook(memberId, bookId)
        |
        +---> HTTP PUT /api/members/:id
        |     (push bookId to borrowedBooks[])
        |
        v
TransactionService.addTransaction({type:'borrow'})
        |
        +---> HTTP POST /api/transactions
        |
        v
NotificationService.showSuccess("Book borrowed!")
```

### Component Communication

```
                     +------------------+
                     |  App Component   |
                     |  (router-outlet) |
                     +--------+---------+
                              |
            +-----------------+------------------+
            |                 |                  |
    +-------v------+  +------v-------+  +-------v--------+
    | HeaderComp   |  | Page Comps   |  | MatProgressBar |
    | (nav, login) |  | (routed)     |  | (loading)      |
    +-------+------+  +------+-------+  +----------------+
            |                |
            |         +------+------+
            |         |             |
            v         v             v
    MemberService   BookService   TransactionService
    (auth state)    (book data)   (history data)
            \         |           /
             \        |          /
              v       v         v
            HttpClient + Interceptors
                    |
                    v
              json-server
```

---

## 5. Project Structure

```
library-management-system/
|-- angular.json                 # Angular CLI workspace configuration
|-- db.json                      # json-server mock database
|-- package.json                 # Dependencies and scripts
|-- proxy.conf.json              # Dev server proxy: /api -> localhost:3001
|-- tsconfig.json                # Base TypeScript configuration
|-- tsconfig.app.json            # App-specific TS config
|-- tsconfig.spec.json           # Test-specific TS config (vitest/globals)
|-- public/
|   `-- no-cover.svg             # Local fallback for missing book covers
`-- src/
    |-- index.html               # HTML entry point
    |-- main.ts                  # Angular bootstrap entry
    |-- styles.css               # Global CSS (body, utilities)
    |-- material-theme.scss      # Angular Material M3 theme (Azure/Blue)
    `-- app/
        |-- app.ts               # Root component
        |-- app.html             # Root template (header + loading + outlet)
        |-- app.css              # Root styles
        |-- app.config.ts        # Provider configuration (router, http, animations)
        |-- app.routes.ts        # Route definitions (14 routes)
        |-- app.spec.ts          # Root component test
        |
        |-- models/
        |   |-- book.model.ts    # Book interface, BookGenre type, BOOK_GENRES const
        |   |-- member.model.ts  # Member interface
        |   `-- transaction.model.ts  # Transaction interface
        |
        |-- services/
        |   |-- book.ts          # BookService - CRUD + borrow/return (BehaviorSubject)
        |   |-- book.spec.ts
        |   |-- member.ts        # MemberService - CRUD + auth (BehaviorSubject)
        |   |-- member.spec.ts
        |   |-- transaction.ts   # TransactionService - history tracking
        |   |-- notification.ts  # NotificationService - MatSnackBar wrapper
        |   `-- loading.ts       # LoadingService - request counter
        |
        |-- interceptors/
        |   |-- error.interceptor.ts    # HTTP error handling + user notifications
        |   `-- loading.interceptor.ts  # Global loading bar show/hide
        |
        |-- guards/
        |   `-- auth.guard.ts    # CanActivateFn - redirects to /login if not authenticated
        |
        |-- pipes/
        |   `-- book-filter.pipe.ts  # BookFilterPipe - filters by genre/author/title/availability
        |
        |-- directives/
        |   |-- highlight-popular.directive.ts   # Gold border on popular books
        |   `-- highlight-overdue.directive.ts   # Red border on overdue books
        |
        `-- components/
            |-- header/              # Sticky toolbar with responsive nav
            |-- home/                # Dashboard with live statistics
            |-- book-list/           # Book catalog with filters, sort + pagination
            |-- book-detail/         # Single book view with actions
            |-- add-book/            # Add/edit book form with ISBN cover preview
            |-- member-list/         # Member table with sort, pagination, actions
            |-- member-detail/       # Single member view with borrowed books
            |-- add-member/          # Add/edit member form
            |-- borrow-book/         # Borrow dialog (member selection)
            |-- return-book/         # Return page with search + overdue display
            |-- transaction-history/ # Transaction log with filters
            |-- login/               # Login page (member ID)
            `-- confirm-dialog/      # Reusable confirmation dialog
```

---

## 6. Application Screenshots

> Since this is a CLI-generated documentation, below are text-based wireframes of each major view.

### Home Page (Dashboard)

```
+================================================================+
|  [Library Logo]  Home  Books  Members  Borrow  Return  History |
+================================================================+
|                                                                 |
|  Welcome to the Library Management System                       |
|  Manage your library's books, members, and transactions.        |
|                                                                 |
|  +----------+ +----------+ +----------+                         |
|  | Total    | | Available| | Borrowed |                         |
|  | Books    | | Books    | | Books    |                         |
|  |   10     | |   8      | |   2      |                         |
|  +----------+ +----------+ +----------+                         |
|  +----------+ +----------+ +----------+                         |
|  | Overdue  | | Total    | | Total    |                         |
|  | Books    | | Members  | | Trans.   |                         |
|  |   1      | |   4      | |   2      |                         |
|  +----------+ +----------+ +----------+                         |
|                                                                 |
|  Quick Actions:                                                 |
|  [Browse Catalog]  [Borrow Book]  [Return Book]  [Members]     |
+================================================================+
```

### Book Catalog

```
+================================================================+
|  Book Catalog                           [Log in to Add Book]    |
|-----------------------------------------------------------------|
|  [Search by Title]  [Search by Author]  [Genre v]  [Avail. v]  |
|  [Clear Filters]                                                |
|-----------------------------------------------------------------|
|  +------------------+ +------------------+ +------------------+ |
|  | [Cover Image]    | | [Cover Image]    | | [Cover Image]    | |
|  | THE GREAT GATSBY | | TO KILL A        | | 1984             | |
|  | F. Scott Fitz... | | MOCKINGBIRD      | | George Orwell    | |
|  | Genre: Classic   | | Harper Lee       | | Genre: Dystopian | |
|  | Status: Available| | Genre: Classic   | | Status: Borrowed | |
|  | [View Details]   | | Status: Available| | Due: Mar 14, 2026| |
|  +------------------+ | [View Details]   | | [View Details]   | |
|                        +------------------+ +------------------+ |
|                                                                  |
|  [<]  Page 1 of 2  [>]                    6 items per page [v]  |
+==================================================================+
```

### Book Detail

```
+=================================================================+
|  [< Back to Catalog]                                             |
|------------------------------------------------------------------|
|  +-------------+  THE GREAT GATSBY                               |
|  | [Cover]     |  by F. Scott Fitzgerald                         |
|  |             |                                                 |
|  |             |  [Classic]  [Available]                         |
|  +-------------+                                                 |
|                   ISBN: 978-0-7432-7356-5                        |
|                   Published: 1925                                |
|                   A story of the fabulously wealthy Jay          |
|                   Gatsby and his love for Daisy Buchanan...      |
|                                                                  |
|                   [Borrow]  [Delete]                             |
+=================================================================+
```

### Add Book Form

```
+=================================================================+
|  Add New Book                                                    |
|  Fill in the book details below                                  |
|------------------------------------------------------------------|
|  Title:          [________________________] *                    |
|  Author:         [________________________] *                    |
|  Genre:          [Select Genre          v ] *                    |
|  ISBN:           [________________________]                      |
|  Published Year: [________________________]                      |
|  Description:    [________________________]                      |
|                  [________________________]                      |
|  Cover Image URL:[________________________]                      |
|                  (Leave empty to auto-generate from ISBN)         |
|                                                                  |
|  Cover Preview:                                                  |
|  +--------+                                                      |
|  | [img]  |                                                      |
|  +--------+                                                      |
|                                                                  |
|  [Add Book]  [Cancel]                                            |
+=================================================================+
```

### Member List

```
+=================================================================+
|  Library Members                              [+ Add Member]     |
|------------------------------------------------------------------|
|  ID   | Name          | Email              | Phone    | Actions  |
|  -----|---------------|--------------------|---------|---------  |
|  101  | John Doe      | john@email.com     | 555-0101| [i] [x]  |
|  102  | Jane Smith    | jane@email.com     | 555-0102| [i] [x]  |
|  103  | Alice Johnson | alice@email.com    | 555-0103| [i] [x]  |
|  104  | Bob Williams  | bob@email.com      | 555-0104| [i] [x]  |
|------------------------------------------------------------------|
|  [<]  Page 1 of 1  [>]                   10 items per page [v]  |
+=================================================================+
```

### Return Book

```
+=================================================================+
|  Return a Book                                                   |
|------------------------------------------------------------------|
|  [Search borrowed books...                    ]                  |
|------------------------------------------------------------------|
|  Title             | Author        | Member | Due Date | Action  |
|  ------------------|---------------|--------|----------|-------- |
|  1984              | George Orwell | 101    | Mar 14   | [Return]|
|  Brave New World   | Aldous Huxley | 102    | Mar 01   | [Return]|
|                                               OVERDUE!           |
+=================================================================+
```

### Transaction History

```
+=================================================================+
|  Transaction History              Filter: [All Transactions v]   |
|------------------------------------------------------------------|
|  Type     | Book Title       | Member | Date       | Return Date|
|  ---------|------------------|--------|------------|----------- |
|  [Borrow] | 1984             | 101    | Feb 28     | Pending    |
|  [Borrow] | Brave New World  | 102    | Feb 15     | Pending    |
|  [Return] | The Hobbit       | 103    | Feb 10     | Feb 10     |
|------------------------------------------------------------------|
|  [<]  Page 1 of 1  [>]                   10 items per page [v]  |
+=================================================================+
```

### Login

```
+=================================================================+
|                                                                  |
|              +----------------------------+                      |
|              |  Library Login              |                     |
|              |                            |                      |
|              |  Member ID: [___________]  |                      |
|              |                            |                      |
|              |  [Login]                   |                      |
|              |                            |                      |
|              |  Demo IDs: 101, 102,       |                      |
|              |  103, 104                  |                      |
|              +----------------------------+                      |
|                                                                  |
+=================================================================+
```

### Mobile View (< 900px)

```
+========================+
| [=] Library Mgmt  [?]  |
+========================+
| (hamburger opens:)     |
| +--------------------+ |
| | Home               | |
| | Books              | |
| | Members            | |
| | Borrow a Book      | |
| | Return a Book      | |
| | History            | |
| |--------------------| |
| | Login              | |
| +--------------------+ |
+========================+
```

---

## 7. Routing & Navigation

All routes are defined in `src/app/app.routes.ts`. Routes marked with a lock require authentication via `authGuard`.

| Path              | Component                    | Auth | Description                       |
|-------------------|------------------------------|------|-----------------------------------|
| `/`               | HomeComponent                | No   | Dashboard with statistics          |
| `/books`          | BookListComponent            | No   | Book catalog (browse mode)         |
| `/books/add`      | AddBookComponent             | Yes  | Add a new book form                |
| `/books/:id`      | BookDetailComponent          | No   | Single book detail view            |
| `/books/:id/edit` | AddBookComponent             | Yes  | Edit existing book                 |
| `/members`        | MemberListComponent          | No   | Member registry table              |
| `/members/add`    | AddMemberComponent           | Yes  | Add a new member form              |
| `/members/:id`    | MemberDetailComponent        | No   | Single member detail view          |
| `/members/:id/edit` | AddMemberComponent         | Yes  | Edit existing member               |
| `/borrow`         | BookListComponent            | Yes  | Book catalog (borrow mode)         |
| `/return`         | ReturnBookComponent          | Yes  | Return borrowed books              |
| `/transactions`   | TransactionHistoryComponent  | Yes  | Transaction audit log              |
| `/login`          | LoginComponent               | No   | Member ID login                    |
| `**`              | Redirect to `/`              | --   | Wildcard catch-all                 |

The `/borrow` route reuses `BookListComponent` with `data: { mode: 'borrow' }`, which enables the borrow UI mode (showing "Borrow" buttons on available books and defaulting the availability filter to "available").

---

## 8. Components Reference

### Page Components

| Component                  | Selector                    | Template File                        | Key Features                                                       |
|----------------------------|-----------------------------|--------------------------------------|--------------------------------------------------------------------|
| HomeComponent              | `app-home`                  | home.html                            | Live stats via `combineLatest`, quick-action cards                 |
| BookListComponent          | `app-book-list`             | book-list.html                       | Dual mode (browse/borrow), 4 filter pipes, sort, server-side pagination, dialog |
| BookDetailComponent        | `app-book-detail`           | book-detail.html                     | Borrow/return/edit/delete actions, member name resolution, overdue calc |
| AddBookComponent           | `app-add-book`              | add-book.html                        | Template-driven form, ISBN cover auto-gen, live preview, **edit mode via route param** |
| MemberListComponent        | `app-member-list`           | member-list.html                     | Material table with MatSort, delete with guard, server-side pagination, edit |
| MemberDetailComponent      | `app-member-detail`         | member-detail.html                   | Borrowed books list, overdue indicators, edit link                 |
| AddMemberComponent         | `app-add-member`            | add-member.html                      | Template-driven form, email validation, **edit mode via route param** |
| ReturnBookComponent        | `app-return-book`           | return-book.html                     | Search filter, overdue display, confirm dialog                     |
| TransactionHistoryComponent| `app-transaction-history`   | transaction-history.html             | Type filter, paginated table, color-coded chips                    |
| LoginComponent             | `app-login`                 | login.html                           | Member ID input, demo hints                                        |
| HeaderComponent            | `app-header`                | header.html                          | Responsive nav, mobile drawer, login/logout state                  |

### Dialog Components

| Component              | Selector               | Template  | Purpose                                      |
|------------------------|------------------------|-----------|----------------------------------------------|
| BorrowBookComponent    | `app-borrow-book`      | External  | Member selection for borrowing (reactive form)|
| ConfirmDialogComponent | `app-confirm-dialog`   | Inline    | Reusable yes/no confirmation                 |

---

## 9. Services Reference

### BookService (`src/app/services/book.ts`)

Singleton service managing the book collection via a `BehaviorSubject<Book[]>` cache.

| Method                          | Returns              | Description                                          |
|---------------------------------|----------------------|------------------------------------------------------|
| `getBooks()`                    | `Observable<Book[]>` | All books (reactive)                                 |
| `getBookById(id)`               | `Observable<Book>`   | Single book lookup                                   |
| `getBorrowedBooks()`            | `Observable<Book[]>` | Books where `isAvailable === false`                  |
| `addBook(book)`                 | `Observable<Book>`   | POST + cache update (optimistic fallback)            |
| `updateBook(book)`              | `Observable<Book>`   | PUT + cache update                                   |
| `deleteBook(id)`                | `Observable<void>`   | DELETE + cache removal (no optimistic fallback)       |
| `borrowBook(bookId, memberId)`  | `Observable<boolean>`| Sets availability, assigns member, sets 14-day due   |
| `returnBook(bookId)`            | `Observable<boolean>`| Clears borrow state, marks available                 |
| `getBooksPaginated(page, limit)`| `Observable<PaginatedResult<Book>>` | Server-side paginated fetch with `X-Total-Count` header |

### MemberService (`src/app/services/member.ts`)

Singleton service managing members and authentication state.

| Method                              | Returns               | Description                                  |
|-------------------------------------|-----------------------|----------------------------------------------|
| `getMembers()`                      | `Observable<Member[]>`| All members (reactive)                       |
| `getMemberById(id)`                 | `Observable<Member>`  | Single member lookup                         |
| `addMember(member)`                 | `Observable<Member>`  | POST + cache update                          |
| `updateMember(member)`              | `Observable<Member>`  | PUT + cache update                           |
| `deleteMember(id)`                  | `Observable<void>`    | DELETE + cache removal + auto-logout if self  |
| `login(memberId)`                   | `Observable<boolean>` | Sets auth state if member found              |
| `logout()`                          | `void`                | Clears auth state                            |
| `getIsLoggedIn()`                   | `Observable<boolean>` | Auth state observable                        |
| `getCurrentMember()`                | `Observable<Member>`  | Current logged-in member                     |
| `addBorrowedBook(memberId, bookId)` | `void`                | Adds book to member's borrowedBooks[]        |
| `removeBorrowedBook(memberId, bookId)` | `void`             | Removes book from member's borrowedBooks[]   |
| `getMembersPaginated(page, limit)`  | `Observable<PaginatedResult<Member>>` | Server-side paginated fetch with `X-Total-Count` header |

### TransactionService (`src/app/services/transaction.ts`)

| Method                     | Returns                    | Description                        |
|----------------------------|----------------------------|------------------------------------|
| `getTransactions()`        | `Observable<Transaction[]>`| All transactions (reactive)        |
| `addTransaction(tx)`       | `Observable<Transaction>`  | POST + cache append                |

### NotificationService (`src/app/services/notification.ts`)

Wrapper around `MatSnackBar` providing typed notification methods.

| Method                        | Duration | Style Class        |
|-------------------------------|----------|--------------------|
| `showSuccess(message)`        | 3000ms   | `snackbar-success` |
| `showError(message)`          | 5000ms   | `snackbar-error`   |
| `showInfo(message)`           | 3000ms   | `snackbar-info`    |
| `showWarning(message)`        | 4000ms   | `snackbar-warning` |
| `clear()`                     | --       | Dismisses active   |

### LoadingService (`src/app/services/loading.ts`)

Tracks concurrent HTTP requests to show/hide a global progress bar.

| Method         | Description                                              |
|----------------|----------------------------------------------------------|
| `getLoading()` | Observable<boolean> -- true when any request is pending  |
| `show()`       | Increments request counter                               |
| `hide()`       | Decrements counter; emits false when counter reaches 0   |

---

## 10. Models / Interfaces

### Book (`src/app/models/book.model.ts`)

```typescript
interface Book extends BaseEntity {
  title: string;
  author: string;
  genre: string;
  isbn?: string;
  publishedYear?: number;
  description?: string;
  isAvailable: boolean;
  borrowDate?: Date | string;
  dueDate?: Date | string;
  memberId?: string;
  coverImage?: string;
}
```

**Genres:** Classic, Dystopian, Fantasy, Romance, Science Fiction, Mystery, Thriller, Non-Fiction

### Member (`src/app/models/member.model.ts`)

```typescript
interface Member extends BaseEntity {
  name: string;
  email: string;
  phone?: string;
  membershipDate: Date | string;
  borrowedBooks: string[];  // Array of book IDs
}
```

### Transaction (`src/app/models/transaction.model.ts`)

```typescript
interface Transaction extends BaseEntity {
  bookId: string;
  memberId: string;
  bookTitle?: string;
  memberName?: string;
  date: Date | string;
  returnDate?: Date | string;
  type: 'borrow' | 'return';
}
```

### BaseEntity

```typescript
interface BaseEntity {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
}
```

---

## 11. Pipes, Directives & Guards

### BookFilterPipe (`src/app/pipes/book-filter.pipe.ts`)

A standalone pure pipe used to chain multiple filters on the book list.

**Usage in template:**

```html
books | bookFilter:'genre':selectedGenre
      | bookFilter:'author':searchAuthor
      | bookFilter:'title':searchTitle
      | bookFilter:'availability':selectedAvailability
```

**Supported filter types:**

| Filter Type     | Matching Logic                          |
|-----------------|-----------------------------------------|
| `'genre'`       | Exact match (case-insensitive)          |
| `'author'`      | Substring match (case-insensitive)      |
| `'title'`       | Substring match (case-insensitive)      |
| `'availability'`| `'available'` or `'borrowed'` filter    |

### HighlightPopularDirective (`src/app/directives/highlight-popular.directive.ts`)

**Selector:** `[appHighlightPopular]`

Applies a gold border and box-shadow to book cards marked as popular. Implements `OnChanges` to react to input changes.

```html
<mat-card [appHighlightPopular]="isPopular(book.id)">
```

### HighlightOverdueDirective (`src/app/directives/highlight-overdue.directive.ts`)

**Selector:** `[appHighlightOverdue]`

Applies a red border and light red background to elements when the provided due date is in the past. Implements `OnChanges`.

```html
<mat-card [appHighlightOverdue]="book.dueDate">
```

### authGuard (`src/app/guards/auth.guard.ts`)

A functional `CanActivateFn` guard that:
1. Checks `MemberService.getIsLoggedIn()` (takes first emission via `take(1)`)
2. If not logged in, redirects to `/login` and denies access
3. If logged in, allows navigation

---

## 12. HTTP Interceptors

Both interceptors are registered in `app.config.ts` via `withInterceptors([errorInterceptor, loadingInterceptor])`.

### loadingInterceptor (`src/app/interceptors/loading.interceptor.ts`)

- Calls `LoadingService.show()` before every HTTP request
- Calls `LoadingService.hide()` in `finalize()` (runs on both success and error)
- This drives the `<mat-progress-bar>` in the root component

### errorInterceptor (`src/app/interceptors/error.interceptor.ts`)

Catches HTTP errors and shows appropriate user-facing notifications:

| Condition                  | Notification Message                                  |
|----------------------------|-------------------------------------------------------|
| Client-side error          | Shows the error event message                         |
| Status 200 (parse error)   | "Unable to connect to API server. Using local data."  |
| Status 0 (network error)   | "Unable to connect to server. Using local data."      |
| Status 404                 | "Resource not found."                                 |
| Status 500                 | "Internal server error. Please try again later."      |
| Other status codes         | "Error {status}: {message}"                           |

All errors are re-thrown after notification so services can handle them in their `catchError` blocks.

---

## 13. Theming & Styling

### Material Theme (`src/material-theme.scss`)

The application uses Angular Material's **M3 (Material Design 3)** theming system:

- **Primary palette:** Azure (`mat.$azure-palette`)
- **Tertiary palette:** Blue (`mat.$blue-palette`)
- **Typography:** Roboto
- **Density:** 0 (default)
- **Color scheme:** Light

### Global Styles (`src/styles.css`)

Minimal global styles:
- Full-height body with Roboto font
- Utility classes: `.full-width`, `.text-center`, `.mt-16`, `.mb-16`

### Component Styles

Each component uses Angular's `ViewEncapsulation.Emulated` (default) for scoped CSS. Common patterns:
- Responsive grid layouts using CSS Grid (`auto-fill`, `minmax()`)
- Flexbox for form layouts and card actions
- CSS variables from Material theme (`--mat-sys-*`)
- Breakpoint at **900px** for mobile navigation

---

## 14. Testing

### Framework

- **Vitest 4.x** integrated via Angular's `@angular/build:unit-test` builder
- **jsdom** for DOM environment simulation
- **Vitest globals** enabled (`describe`, `it`, `expect`, `vi` available without imports)
- TypeScript types provided by `vitest/globals` in `tsconfig.spec.json`

### Test Statistics

```
Test Files:  24 passed (24 total)
Tests:       176 passed (176 total)
Duration:    ~11s
```

### Test Files

| Test File                              | Tests | Key Assertions                                   |
|----------------------------------------|-------|--------------------------------------------------|
| `app.spec.ts`                          | 1     | App component creates                            |
| `header.spec.ts`                       | 9     | Creates, observables init, mobile menu toggle/close, logout, toolbar rendering |
| `home.spec.ts`                         | 9     | Creates, stats$ observable, total/available/borrowed/overdue counts, members, transactions, template cards |
| `book-list.spec.ts`                    | 20    | Creates, browse mode, filters, sorting (title/year/status/direction), pagination, popular books, clear filters, server/client pagination switching |
| `book-detail.spec.ts`                  | 10    | Creates, book$ init, member name resolution, overdue detection, days overdue calc, edge cases |
| `add-book.spec.ts`                     | 5     | Creates, ISBN cover URL gen, hyphen stripping     |
| `add-member.spec.ts`                   | 2     | Creates, empty field init                        |
| `member-list.spec.ts`                  | 14    | Creates, columns, pagination, sort (name/date/books), page change, delete blocked for active borrowers |
| `member-detail.spec.ts`               | 6     | Creates, overdue detection, days calc, edge cases|
| `login.spec.ts`                        | 11    | Creates, empty/whitespace ID validation, login success/failure, navigation, snackbar messages, form rendering, demo hints |
| `borrow-book.spec.ts`                  | 1     | BorrowBook dialog creates                        |
| `return-book.spec.ts`                  | 3     | Creates, overdue detection, days calc            |
| `transaction-history.spec.ts`          | 4     | Creates, default state, filter reset, pagination |
| `confirm-dialog.spec.ts`              | 4     | Creates, data injection, cancel/confirm returns  |
| `book.spec.ts` (service)              | 15    | CRUD, borrow/return, error fallback, state integrity |
| `member.spec.ts` (service)            | 14    | CRUD, auth, login/logout, borrowedBooks, auto-logout |
| `transaction.spec.ts` (service)       | 5     | CRUD, fallback on failure, empty initial state   |
| `notification.spec.ts` (service)      | 7     | Success/error/info/warning, custom duration, clear |
| `loading.spec.ts` (service)           | 7     | Show/hide, concurrent requests, counter safety   |
| `book-filter.pipe.spec.ts`            | 15    | Genre/author/title/availability, edge cases      |
| `highlight-popular.directive.spec.ts` | 4     | Gold border, toggle on/off, OnChanges            |
| `highlight-overdue.directive.spec.ts` | 6     | Red border, future dates, clear, date changes    |
| `auth.guard.spec.ts`                  | 2     | Redirect when unauthenticated, allow when logged in |
| `loading.interceptor.spec.ts`         | 2     | Show during request, hide on error               |

### Running Tests

```bash
# Single run (CI-friendly)
ng test --no-watch

# Watch mode (development)
ng test
```

---

## 15. Build & Deployment

### Production Build

```bash
npm run build
```

**Output:** `dist/library-management-system/`

**Build Statistics:**

| File              | Raw Size   | Transfer Size |
|-------------------|------------|---------------|
| main-[hash].js    | 990.78 KB  | 205.60 KB     |
| styles-[hash].css | 8.25 KB    | 1.38 KB       |
| **Total**         | **999.03 KB** | **206.98 KB** |

### Budget Configuration

| Budget Type        | Warning  | Error  |
|--------------------|----------|--------|
| Initial bundle     | 1.5 MB   | 2 MB   |
| Component styles   | 4 KB     | 8 KB   |

### Production Optimizations

- Script minification and tree-shaking
- CSS minification with critical CSS inlining
- Content hashing for cache busting
- Font inlining disabled (for offline/CI build compatibility)

### Deployment Notes

The built application is a static SPA. To deploy:

1. Build: `npm run build`
2. Serve the `dist/library-management-system/` directory with any static file server
3. Configure the server to redirect all routes to `index.html` (SPA fallback)
4. For the API, either:
   - Run json-server alongside the static server, or
   - Replace with a real backend API (the app falls back to local data if the API is unreachable)

---

## 16. Angular Concepts Demonstrated

This project demonstrates the following Angular features and best practices:

| Concept                        | Implementation                                                  |
|--------------------------------|-----------------------------------------------------------------|
| **Standalone Components**      | All 14 components use `standalone: true` (no NgModules)         |
| **Routing & Navigation**       | 14 routes with `provideRouter()`, `routerLink`, `routerLinkActive` |
| **Route Guards**               | Functional `CanActivateFn` with `authGuard`                     |
| **Route Data**                 | `/borrow` route uses `data: { mode: 'borrow' }` for component reuse |
| **Route Params (Edit Mode)**   | `/books/:id/edit` and `/members/:id/edit` reuse add components  |
| **Template-Driven Forms**      | AddBook, AddMember, Login (NgModel, validation, NgForm)         |
| **Reactive Forms**             | BorrowBook dialog (FormBuilder, FormGroup, Validators)          |
| **Form Validation**            | Required, email, pattern (ISBN), min/max (year), custom submit  |
| **Services & DI**              | 5 root-scoped injectable services                               |
| **HttpClient**                 | CRUD operations with json-server REST API                       |
| **RxJS Observables**           | BehaviorSubject, combineLatest, map, tap, take, catchError, finalize |
| **HTTP Interceptors**          | Functional interceptors for loading + error handling            |
| **Custom Pipes**               | BookFilterPipe (standalone, pure, chainable)                    |
| **Custom Directives**          | HighlightPopular + HighlightOverdue (attribute, OnChanges)      |
| **Angular Material (M3)**      | Cards, Tables, Dialogs, Forms, Toolbar, Icons, Paginator, Sort, etc. |
| **Material Theming**           | Custom M3 theme with Azure palette                              |
| **Responsive Design**          | CSS Grid, media queries, mobile hamburger menu                  |
| **Component Communication**    | @Input (directives), DI (services), MatDialog (data injection)  |
| **Async Pipe**                 | Used throughout templates for observable subscription management |
| **Error Handling**             | HTTP interceptor + service-level catchError with fallback data  |
| **Server-Side Pagination**     | json-server `_page`/`_limit` with `X-Total-Count` header, fallback to client-side |
| **Column Sorting**             | MatSort on member table, dropdown sort on book catalog          |
| **Testing**                    | Vitest with Angular TestBed, 24 spec files, 176 tests         |

---

*Generated on February 28, 2026. Build: zero errors, zero warnings. Tests: 24 files, 176 tests, all passing.*
