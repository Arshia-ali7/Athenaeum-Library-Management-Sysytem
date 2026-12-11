# Athenaeum — Online Library Management System

A full-stack **Online Library Management System** built with **Java (Spring Boot)**, **React**, **HTML5**, **CSS3**, and **Bootstrap 5**, designed for Administrators, Library Staff, and Members—and ready to deploy live on **Vercel**.

---

## Roles & Implemented Features

### 1. Administrator (`/admin`)
- **Manage Book Records**: Add, update, and remove books (ISBN, title, author, category, publisher, year, shelf location, total & available copies).
- **Manage Staff Accounts**: Create, edit, suspend/activate, and delete staff accounts.
- **Manage User Accounts & Registrations**: Approve `PENDING` member registrations, create/edit member profiles, suspend/reactivate or delete accounts.
- **Reports**: View live metrics and filterable reports for **Issued**, **Returned**, and **Overdue** books, plus category inventory distribution, CSV export, and printable reports.

### 2. Staff (`/staff`)
- **Search Available Books**: Filter by title, author, category, ISBN, and availability.
- **Issue Books**: Issue available books directly to registered active users with configurable loan periods (7, 14, 21, 30 days).
- **Record Returns**: Mark issued books as returned, automatically restoring shelf availability and calculating overdue fines ($1.50/day).
- **Track Overdue & Requests**: Monitor overdue books and approve/decline pending member borrow requests.

### 3. User / Member (`/portal`)
- **Register & Profile**: Register a new member profile (auto-assigned `LIB-XXXX` member code) and update profile details.
- **Search & Borrow**: Search books by title, author, or category, inspect details, borrow immediately, or submit a request for staff issue.
- **Loans & History**: View active issued books, due dates, overdue alerts, and full borrowing history.

---

## Demo Accounts (Pre-seeded)

| Role | Username | Password |
| :--- | :--- | :--- |
| **Administrator** | `admin` | `admin123` |
| **Library Staff** | `staff` | `staff123` |
| **Member (User)** | `user` | `user123` |

---

## Project Structure

```text
Library Management System/
├── backend/                  # Java 17 + Spring Boot 3.3 REST API (Maven + H2/PostgreSQL + Dockerfile)
├── frontend/                 # React 18 + Vite + HTML + CSS + Bootstrap 5 UI
├── vercel.json               # Root Vercel deployment configuration (SPA rewrites + frontend build)
└── README.md
```

---

## Running Locally

### 1. Start the Java Spring Boot Backend (Port 8080)
Requires **JDK 17+** and **Maven 3.9+**:
```bash
cd backend
mvn spring-boot:run
```
The API starts at `http://localhost:8080/api` with an H2 file database at `backend/data/librarydb` and seeds initial books, accounts, and borrowing records automatically.

### 2. Start the React + Bootstrap Frontend (Port 5173)
Requires **Node.js 18+**:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`. Vite automatically proxies `/api` requests to the Java backend (`http://localhost:8080`).

---

## Deploying Live on Vercel

### Option A: Instant Live Deployment on Vercel
1. Push this folder to a GitHub repository.
2. Import the repository in **Vercel** (`https://vercel.com/new`) with the root directory (`./`).
3. `vercel.json` automatically installs and builds `frontend/` and configures SPA routing (`/(.*) -> /index.html`).
4. Even without an external Java server connected yet, the app runs seamlessly in **Live Cloud Mode** (browser-persisted parity store) so every Admin, Staff, and Member workflow works live!

### Option B: Connect the Live Java Spring Boot Backend to Vercel
1. Deploy `backend/` using the included `backend/Dockerfile` to **Render**, **Railway**, **Fly.io**, or **Koyeb**.
   - Optional environment variables: `DATABASE_URL` (PostgreSQL JDBC URL), `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS=https://your-app.vercel.app`.
2. In your Vercel project **Settings → Environment Variables**, add:
   - `VITE_API_BASE_URL` = `https://your-java-backend-url/api`
3. Redeploy on Vercel. The navbar status badge will automatically switch to **Java API Live**.
