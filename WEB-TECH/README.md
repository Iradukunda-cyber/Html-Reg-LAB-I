# Nexora University Portal

A responsive HTML5/CSS3/JavaScript coursework portal served by Apache.

## Run with Apache (XAMPP)

1. Start Apache in XAMPP.
2. Open `http://localhost/WEB-TECH/index.html`.

## Coursework features

- Semantic home, about and contact pages with shared navigation and footer.
- Three validated HTML5 forms: contact, registration, student login and staff login.
- Two account classes (student and staff) with separate logins and dashboards.
- Demo accounts load from `data/users.json` with a built-in fallback; browser registrations are saved only in localStorage and sign in to the matching dashboard automatically.
- `server-time.php` renders the current date and time on the Apache/PHP server.
- HTTP test results and Developer Tools instructions are in `HTTP_STATUS.md`.

### Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@nexora.test` | `student123` |
| Staff | `staff@nexora.test` | `staff123` |
