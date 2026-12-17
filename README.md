# AppTrack – Internship & Job Application Tracker

AppTrack helps students keep every internship or job application in one place. Users can track each application's stage, set follow-up dates, and see simple stats, instead of juggling messy spreadsheets.

Built with the MERN stack (MongoDB, Express.js, React, Node.js) as the Frigga Cloud Software Developer Intern assessment.

## Features

- Sign up and log in (JWT authentication, bcrypt-hashed passwords)
- Add, view, edit and delete applications (company, role, status, job type, location, stipend, URL, notes)
- Status tracking: Applied, Online assessment, Interview, Offer, Rejected, Withdrawn, with a dated status history
- Search by company or role, filter by status, sort, and paginate (filters are kept in the URL)
- Dashboard: totals, response rate, breakdown by status, overdue and upcoming follow-ups
- Validation on both frontend and backend, plus one central error handler with consistent JSON errors
- Loading, empty and error states; confirmation before deleting
- Each user only sees their own data

## Technologies

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, react-hook-form, react-hot-toast |
| Backend | Node.js, Express, Joi, JWT, bcryptjs, Helmet, CORS, express-rate-limit |
| Database | MongoDB with Mongoose |
| Testing | Jest + Supertest + mongodb-memory-server (backend), Vitest + React Testing Library (frontend) |

## Architecture

@'
# AppTrack – Internship & Job Application Tracker

## 1. Project description

Students applying to many internships lose track of where they applied, which stage each application is at, and when to follow up. AppTrack keeps each user's applications in one place, tracks their stages, highlights upcoming follow-ups and shows simple stats.

Built with the MERN stack (MongoDB, Express.js, React, Node.js) for the Frigga Cloud Software Developer Intern assessment.

## 2. Features and functionality

- Sign up and log in (JWT authentication, bcrypt-hashed passwords)
- Add, view, edit and delete applications (company, role, status, job type, location, stipend, job URL, notes)
- Status tracking (Applied, Online assessment, Interview, Offer, Rejected, Withdrawn) with a dated status history
- Search by company or role, filter by status, sort, and paginate (filters are kept in the URL)
- Dashboard: total applications, response rate, breakdown by status, overdue and upcoming follow-ups
- Validation on both frontend and backend, and one central error handler returning consistent JSON errors
- Loading, empty and error states, and a confirmation dialog before deleting
- Each user can only see their own data

## 3. Technologies used

| Layer | Tools |
|---|---|
| Frontend | React 18, Vite, React Router, Axios, react-hook-form, react-hot-toast |
| Backend | Node.js, Express, Joi, JWT, bcryptjs, Helmet, CORS, express-rate-limit |
| Database | MongoDB with Mongoose |
| Testing | Jest, Supertest, mongodb-memory-server (backend); Vitest, React Testing Library (frontend) |

## 4. Application architecture

```
apptrack/
├── client/                 React app
│   └── src/{api, components, context, hooks, pages, utils, tests}
└── server/                 Express API
    ├── src/
    │   ├── routes/         URL to controller
    │   ├── controllers/    handle request and response only
    │   ├── services/       business logic and database queries
    │   ├── models/         Mongoose schemas (User, Application)
    │   ├── validators/     Joi schemas
    │   ├── middleware/     auth, validation, rate limit, error handling
    │   └── utils/          ApiError, asyncHandler
    └── tests/              API tests
```

Request flow: route, then middleware (auth, validation), controller, service, model, MongoDB. Any error goes to a single error-handling middleware.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | Log in |
| GET | /api/auth/me | Current user |
| GET | /api/applications | List (search, status, sort, page, limit) |
| POST | /api/applications | Create |
| GET / PATCH / DELETE | /api/applications/:id | Read, update, delete |
| GET | /api/applications/stats | Counts by status and response rate |
| GET | /api/applications/follow-ups | Overdue and upcoming follow-ups |

## 5. Setup and installation

Requirements: Node.js 18+ and MongoDB running locally (or a MongoDB Atlas connection string).

```bash
git clone https://github.com/isumant96/apptrack.git
cd apptrack

# Backend
cd server
cp .env.example .env      # Windows: copy .env.example .env
# edit .env and set JWT_SECRET to a long random string
npm install

# Frontend (in a new terminal, from the apptrack folder)
cd client
npm install
```

## 6. Running the application

```bash
# Terminal 1: API on http://localhost:5000
cd server
npm run dev

# Terminal 2: app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173 and create an account.

### Running the tests

```bash
cd server && npm test     # 28 API tests
cd client && npm test     # component and utility tests
```

## 7. Demonstration (walkthrough)

1. Open http://localhost:5173/register and create an account. You land on an empty dashboard.
2. Click "Add application" and fill in company, role, status and an optional follow-up date.
3. The Applications page lists everything. Search by company or role, filter by status, sort and page through results.
4. Open an application to change its status from a dropdown. The status history timeline updates.
5. The Dashboard shows totals, response rate, a breakdown by status, and overdue and upcoming follow-ups.
6. Delete an application (a confirmation dialog appears) and log out.

## 8. AI development experience – Code0

I installed the Code0 (CodeZero) extension from Frigga Labs and signed in with Frigga. When I opened the chat and asked a question, it answered "Not logged in · Please run /login", and /login was not available in my environment, so I could not get responses from it. I have reported this to Frigga Cloud and will add my Code0 usage here once it works.

Other help I had: the initial project structure and starter code were drafted with a general AI assistant. I then ran and checked it myself: all 28 backend tests pass, and I tested sign-up, adding and editing applications, filters, and the dashboard in the browser.

## 9. Code0 tasks

No Code0 tasks could be completed because of the login issue above. Tasks I planned to do with it:

1. Explain how the auth middleware works
2. Review the error handler for edge cases
3. Add a configurable `?days=` option to the follow-ups endpoint, with a test

## Known limitations

- No password reset or email verification
- Follow-up reminders show on the dashboard only; no emails are sent
- The login token is stored in localStorage (an httpOnly cookie would be safer in production)
- No shared or team accounts
- No ESLint or Prettier configuration yet
- Code0 could not be used because of the login issue
