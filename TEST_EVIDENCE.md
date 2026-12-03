# Test Evidence

## 1. Automated regression tests (CI)
Every push runs npm test on GitHub Actions: https://github.com/mswetha172008-dotcom/Edvyro-Production-Ready-Capstone/actions

Result: 28 tests, 28 passed, 0 failed
(22 tests carried over from the previous milestone, plus 6 new tests for health checks, logging and HSTS)

![CI passed](evidence-ci.jpg)

## 2. Health checks (live application)
- /health returns status ok and the uptime
- /ready checks the database and returns the number of internships (503 if the database fails)

![Health check](evidence-health.jpg)

## 3. Accessibility and performance (PageSpeed Insights, mobile)
| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| __ | __ | __ | __ |

![PageSpeed Insights](evidence-pagespeed.jpg)

## 4. Security headers (securityheaders.com)
Grade: __

![Security headers](evidence-headers.jpg)

## 5. Manual regression checklist (live application)
- [ ] Internships load and cards are shown
- [ ] Search, domain filter and pagination work
- [ ] Searching for "xyz" shows the empty state
- [ ] Invalid form fields show messages
- [ ] A valid application shows the success message and the card shows "Applied"
- [ ] Applying twice with the same email shows "You have already applied"
- [ ] Layout works on mobile, tablet and desktop
- [ ] Everything works with the keyboard only
