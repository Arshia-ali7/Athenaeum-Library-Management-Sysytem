# Athenaeum — Online Library Management System

A full-stack **Online Library Management System** built with **Java 17 (Spring Boot 3.3)**, **React 18 (Vite)**, **HTML5**, **CSS3**, and **Bootstrap 5**, designed for **Administrators**, **Library Staff**, and **Members**, with **Docker** support for the backend and **Vercel** deployment configuration for the frontend.

---

## Roles & Implemented Features

### 1. Administrator (`/admin`)
- **Manage Book Records:** Add, update, and remove books (ISBN, title, author, category, publisher, year, shelf location, total & available copies).
- **Manage Staff Accounts:** Create, edit, suspend/activate, and delete staff accounts.
- **Manage User Accounts & Registrations:** Approve `PENDING` member registrations, create/edit member profiles, and suspend/reactivate or delete accounts.
- **Reports:** View live metrics and filterable reports for **Issued**, **Returned**, and **Overdue** books, plus category inventory distribution, CSV export, and printable reports.

### 2. Staff (`/staff`)
- **Search Available Books:** Filter books by title, author, category, ISBN, and availability.
- **Issue Books:** Issue available books directly to registered active users with configurable loan periods (7, 14, 21, or 30 days).
- **Record Returns:** Mark issued books as returned, automatically restoring shelf availability and calculating overdue fines ($1.50/day).
- **Track Overdue & Requests:** Monitor overdue books and approve/decline pending member borrow requests.

### 3. User / Member (`/portal`)
- **Register & Profile:** Register a new member profile (auto-assigned `LIB-XXXX` member code) and update profile details.
- **Search & Borrow:** Search books by title, author, or category, inspect book details, borrow immediately, or submit a request for staff issue.
- **Loans & History:** View active issued books, due dates, overdue alerts, and full borrowing history.

---

## Project Structure

```text
Library Management System/
├── backend/                  # Java 17 + Spring Boot 3.3 REST API (Maven + H2/PostgreSQL + Dockerfile)
├── frontend/                 # React 18 + Vite + HTML5 + CSS3 + Bootstrap 5 UI
├── vercel.json               # Root Vercel deployment 
└── README.md
