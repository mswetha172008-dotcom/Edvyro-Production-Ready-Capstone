# Security Checklist

- [x] Parameterized SQL queries only; no user input is concatenated into SQL (src/repository.js). LIKE wildcards in search are escaped.
- [x] Server-side validation of every input, even though the client also validates (src/validate.js).
- [x] Rate limiting: 100 requests per minute on /api and 5 applications per 10 minutes per client, with 429 and Retry-After (src/security.js, src/routes.js).
- [x] Secure headers: Content-Security-Policy, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, Cross-Origin-Resource-Policy. X-Powered-By is disabled.
- [x] HSTS is sent over HTTPS, and the hosted app is served over HTTPS (src/security.js).
- [x] The app trusts one proxy so rate limiting uses the real client IP when hosted (server.js).
- [x] Request body limited to 10 KB. Invalid JSON returns 400 and oversized bodies return 413.
- [x] XSS protection: the frontend renders API data with textContent only (no innerHTML) and the CSP blocks inline scripts.
- [x] Duplicate applications blocked by a UNIQUE database constraint and a 409 response.
- [x] Generic 500 error messages. Stack traces and internal errors are never sent to the client.
- [x] Logs never contain request bodies, emails or phone numbers (src/logger.js).
- [x] API responses are not cached (Cache-Control: no-store) and do not echo phone numbers.
- [x] No secrets in the repository. The database file and .env are in .gitignore.

## Not included (future work)
- Authentication and CAPTCHA
- A shared rate-limit store (the limiter is in memory and works for a single server instance)
- Persistent database storage and backups (the free hosting plan resets the SQLite file on redeploy)
