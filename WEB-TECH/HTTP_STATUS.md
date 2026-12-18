# Local Apache verification

The portal was served from XAMPP Apache at `http://localhost/WEB-TECH/`.

| Resource | Expected status |
| --- | --- |
| `index.html` | 200 OK |
| `about.html` | 200 OK |
| `contact.html` | 200 OK |
| `server-time.php` | 200 OK |
| `student-login.html` | 200 OK |
| `staff-login.html` | 200 OK |
| `register.html` | 200 OK |
| `student-dashboard.html` | 200 OK |
| `staff-dashboard.html` | 200 OK |
| `data/users.json` | 200 OK |

## Developer Tools check

1. Open `http://localhost/WEB-TECH/index.html` in Chrome or Edge.
2. Press `F12`, then choose **Network**.
3. Reload the page (`Ctrl+R`).
4. Select the `index.html` request and read **Status Code: 200 OK** in the Headers panel.

The PHP page also returns `200 OK` and displays a server-generated time in the `Africa/Johannesburg` timezone.
