# Edvyro Internship Portal (Production-Ready Capstone)

![CI](https://github.com/mswetha172008-dotcom/Edvyro-Production-Ready-Capstone/actions/workflows/ci.yml/badge.svg)

- Live application: YOUR-LIVE-URL
- Walkthrough video: YOUR-VIDEO-LINK
- Test evidence: TEST_EVIDENCE.md
- Security checklist: SECURITY_CHECKLIST.md

The free hosting plan sleeps when idle, so the first load can take up to a minute.

## What it is
A full-stack internship portal. Visitors browse internships, search and filter them, and submit a validated application. It combines the earlier milestones: the responsive board, the REST API with persistent data, and the secure application form.

## User Journey
1. The list loads with loading placeholders, automatic retry and a clear error state with a Try again button
2. Search, domain filter and pagination, with an empty state when nothing matches
3. Apply opens an accessible dialog with labelled fields and inline validation messages
4. The server validates again and returns field-level errors, duplicate (409) or rate limit (429) messages
5. After a successful application the card shows "Applied" for the rest of the session
6. Responsive layout: 1 column on mobile, 2 on tablet, 3 on desktop. Full keyboard support.

## Architecture
- Frontend: plain HTML, CSS and JavaScript in public/, served by the same server (no CORS needed)
- Backend: Node.js and Express
- Database: SQLite through the built-in node:sqlite module
- Layers: routes, controllers, validation, repository, security middleware, logger, health checks

## Engineering Decisions
- Server-side validation is the source of truth. Client validation only improves the experience.
- Parameterized queries and textContent rendering to prevent SQL injection and XSS.
- node:sqlite avoids native dependencies, so installation and deployment are simple.
- An in-memory rate limiter keeps the project dependency-free. It suits a single instance.
- Frontend and API are served from one origin, which keeps the CSP strict and removes CORS.
- Controllers do not depend on Express, so they can be tested directly with fast unit tests.
- Logs are JSON lines and never include personal data.

## Run Locally
Requires Node.js 22.13 or newer.
```
npm install
npm start
```
Open http://localhost:3000. Run the tests with: npm test

## Configuration
| Variable | Default | Purpose |
|---|---|---|
| PORT | 3000 | server port |
| APPLY_RATE_MAX | 5 | applications allowed per client per 10 minutes |
| DB_PATH | internships.db | SQLite file location |
| LOG_LEVEL | info | error, warn, info or debug |

## API
| Method | Path | Description |
|---|---|---|
| GET | /api/internships | list with page, limit, domain, search |
| GET | /api/internships/:id | one internship |
| GET | /api/domains | distinct domains |
| POST | /api/applications | submit an application |
| GET | /health | liveness check |
| GET | /ready | readiness check (database) |

Errors use { "error": { "code", "message", "details" } } with 400, 404, 409, 413, 429 or 500.

## Observability
- Structured request logs (method, path, status, duration), no request bodies
- /health for liveness and /ready for readiness (returns 503 if the database fails)
- Graceful shutdown on SIGTERM and SIGINT

## Quality Checks
- Automated tests run on every push with GitHub Actions (see TEST_EVIDENCE.md)
- Accessibility and performance: PageSpeed Insights
- Security: security checklist and securityheaders.com
- Regression: the full test suite plus a manual checklist on the live application

## Deployment
Hosted on Render as a Node web service: build command npm install, start command npm start, NODE_VERSION set to 22, health check path /ready.

## Limitations
- The SQLite file is reset when the free hosting instance is redeployed, and seed data is restored
- The in-memory rate limiter is per instance and resets on restart
- No user accounts or authentication
