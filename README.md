# Campus Event Portal

A full-stack web application built for **GDG on Campus, VIT Bhopal University** where students can browse upcoming
campus events, register or cancel seats, and organisers/admins can create, edit, publish, and manage events and
registrations without touching the database directly.

---

## Tech Stack

- **Backend:** Kotlin, Spring Boot, Spring Security (JWT + Role Hierarchy), Spring Data JPA, PostgreSQL
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Axios, React Router

---

## Features & Requirements Coverage

- **01 — Event Directory:** Displays published/upcoming events with date, venue, description, category, and available
  seat counts, along with search and category filtering.
- **02 — Student Registration:** Supports student sign-up and sign-in, seat registration, and registration cancellation
  while preventing duplicate registrations and bookings past event capacity.
- **03 — Organiser / Admin Dashboard:** Protected routes and role checks (`USER`, `ADMIN`, `SUPERADMIN`) allowing
  organisers/admins to create, edit, publish, and manage events, users, and registrations.
- **04 — Data & Validation:** Persists users, events, and registrations in PostgreSQL with server-side validation and
  loading, empty, and error states in the UI.
- **05 — Responsive UI & Verification:** Responsive layout for desktop and mobile viewports, with test cases and demo
  flow instructions below.

---

## Project Structure

```text
├── backend/                  # Kotlin + Spring Boot REST API
│   └── src/main/kotlin/...   # Controllers, DTOs, services, repositories, SecurityConfig
└── frontend/                 # React + TypeScript + Vite client
    └── src/
        ├── api/              # Axios client and auth, events, registrations, users APIs
        ├── components/       # Modals, ProtectedRoute, Layout
        ├── context/          # AuthContext session & role state
        ├── pages/            # AuthPage, EventsPage, AdminDashboard
        ├── types/            # DTO & UI TypeScript interfaces
        └── utils/            # Date formatting & registration validation helpers
```

---

## Local Setup Instructions

### Prerequisites

- **Java (JDK 17+)** and **Gradle / Maven** (for the Spring Boot backend)
- **PostgreSQL** running locally
- **Node.js (v20+ / v24+)** and `npm` (for the React frontend)

### 1. Configure & Run the Backend (`http://localhost:8080`)

Create a PostgreSQL database (for example, `campus_events`) and update `src/main/resources/application.properties` or
`application.yml` with your database URL, username, password, and JWT secret.

Start the Spring Boot server from the backend directory:

```cmd
:: Using Gradle wrapper (Windows cmd)
gradlew.bat bootRun

:: Or Maven wrapper (Windows cmd)
mvnw.cmd spring-boot:run
```

Verify that the server is listening on port `8080`.

### 2. Configure & Run the Frontend (`http://localhost:5173`)

Install dependencies and start the Vite dev server from `frontend/`:

```cmd
cd /d E:\ProjectVITEVE\frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api` requests to `http://localhost:8080`.

---

## Sample Data & Demo Accounts

### Seeded Sample Events (5+ Events)

| Title                           | Category    | Status      | Venue              | Capacity |
|:--------------------------------|:------------|:------------|:-------------------|:---------|
| Cloud & Kotlin Kickoff          | `WORKSHOP`  | `PUBLISHED` | Auditorium Block A | 60       |
| System Design & APIs Talk       | `SEMINAR`   | `PUBLISHED` | Seminar Hall 2     | 100      |
| Campus Hackathon Briefing       | `HACKATHON` | `PUBLISHED` | Lab 304            | 40       |
| UI/UX Design Sprint             | `WORKSHOP`  | `PUBLISHED` | Design Studio      | 35       |
| Open Source Contribution Meetup | `SEMINAR`   | `PUBLISHED` | Conference Room 1  | 50       |
| Upcoming Draft Fest Planning    | `WORKSHOP`  | `DRAFT`     | Main Ground        | 120      |

####CSV Copy-Paste
```csv
id,category,created_at,end_at,entry_fees,description,title,venue,registration_deadline,start_at,status,total_capacity,updated_at
5,WORKSHOP,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,200,Workshop Event,Cloud & Kotlin Kickoff,Auditorium Block A,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,PUBLISHED,60,2026-12-10 20:01:19.000000
6,SEMINAR,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,200,Seminar,System Design & APIs Talk,Seminar Hall 2,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,PUBLISHED,100,2026-12-10 20:01:19.000000
7,HACKATHON,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,50,Hackathon,Campus Hackathon Briefing,Lab 304,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,PUBLISHED,40,2026-12-10 20:01:19.000000
8,WORKSHOP,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,150,Workshop Event,UI/UX Design Sprint,Design Studio,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,PUBLISHED,35,2026-12-10 20:01:19.000000
9,SEMINAR,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,0,Seminar,Open Source Contribution Meetup,Conference Room 1,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,PUBLISHED,50,2026-12-10 20:01:19.000000
10,WORKSHOP,2026-12-10 20:00:26.000000,2026-12-14 09:00:00.000000,0,Workshop Event,Upcoming Draft Fest Planning,Main Ground,2026-12-11 23:59:59.000000,2026-12-14 11:00:00.000000,DRAFT,120,2026-12-10 20:01:19.000000
```

### Demo Accounts

| Role                                           | Usercode     | Email                          | Password                  | Expected Landing / Access                                           |
|:-----------------------------------------------|:-------------|:-------------------------------|:--------------------------|:--------------------------------------------------------------------|
| **Student (`USER`)**                           | `26BCE10847` | `aditya.26bce10847@vitbhopal.ac.in` | `26bce10847` | `/events` (browse, register, cancel)                                |
| **Admin (`ADMIN`)** | `23BCE10589`   | `mayank.23BCE10589@vitbhopal.ac.in`   | `23bce10589`   | `/admin` (create/edit/publish events, manage users & registrations) |
| **SuperAdmin (`SUPERADMIN`)** | `SUPERADMIN`   | `null@null.com`   | `superAdmin!@#mrm#@!`   | `/admin` (create/edit/publish events, manage users & registrations) |

```csv
id,created_at,email,full_name,last_login,password_hash,security_role,updated_at,usercode
1,2026-12-10 02:26:00.216952,null@null.com,Super Admin,2026-12-10 02:48:04.673513,{bcrypt}$2a$10$BeNGu8sinX.TUu290GL5cesZ8yl0FpMWHG2dF5PVTdyI0V6oGAUCe,SUPERADMIN,2026-12-10 02:48:04.703541,SUPERADMIN
3,2026-12-10 10:18:48.213723,mayank.23bce10589@vitbhopal.ac.in,Mayank Sharma,,{bcrypt}$2a$10$BVGxlVKRiq3rB1A7pgn81uy2MdTJH0tUbFL93QFlWbZlli.PnsGai,ADMIN,2026-12-10 10:18:48.213723,23bce10589
2,2026-12-10 02:49:11.405132,aditya.26bce10847@vitbhopal.ac.in,Aditya Kumar,2026-12-10 02:52:10.414131,{bcrypt}$2a$10$gYJjQN3P2U02bXGPm0WPQuvGrdTP8Nho.UnJc0c2iQ8iAGlQFAEbC,USER,2026-12-10 10:38:26.899368,26bce10847
```

---

## Test Cases & Review Demo Checklist

1. **Event Creation & Publishing (Organiser):**
    - Sign in with an `ADMIN` or `SUPERADMIN` account and open the dashboard.
    - Create a new event with date/time, venue, description, category, and seat capacity, then publish it and confirm it
      appears in the event directory.
2. **Student Registration & Duplicate Prevention:**
    - Sign in as a `USER` on `/events`, register for an available event, and verify available seats decrease.
    - Attempt to register for the same event a second time and verify duplicate registration is blocked.
3. **Registration Cancellation:**
    - Cancel an active registration from the student view and verify the seat count increases again and the registration
      is removed.
4. **Full Capacity Enforcement:**
    - Fill all remaining seats of a small-capacity event and attempt an extra registration; verify the booking is
      rejected cleanly without exceeding capacity.
5. **Access Control & Route Protection:**
    - Verify unauthenticated visitors are redirected to `/login` and standard `USER` accounts cannot access
      organiser/admin management routes or endpoints (`401`/`403` or redirect to `/events`).


## Video Demonstration
https://drive.google.com/file/d/19E4REACWdXlpVZtwvW3Chq909GEcXqzj/view?usp=sharing



