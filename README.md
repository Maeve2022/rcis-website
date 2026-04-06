# Rufo dela Cruz Integrated School — Full-Stack Website

## 🚀 Quick Start

### Requirements
- Node.js (v14 or later) — no npm packages needed!

### Run the Server
```bash
node server.js
```

Then open your browser:
- 🌐 **Website** → http://localhost:3000
- 🔧 **Admin Panel** → http://localhost:3000/admin
- 🔑 **Default Password** → `rdcis2025`

---

## 📁 Project Structure

```
rdcis/
├── server.js          ← Node.js backend server (no dependencies)
├── db.json            ← JSON database (auto-created on first run)
└── public/
    ├── index.html     ← Main school website
    ├── admin.html     ← Admin management panel
    ├── style.css      ← Website styles
    ├── admin.css      ← Admin panel styles
    ├── script.js      ← Frontend JS (fetches from API)
    └── admin.js       ← Admin panel JS
```

---

## 🔧 REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/all` | Full database snapshot |
| GET/PUT | `/api/school-info` | School information |
| GET/PUT | `/api/enrollment` | Enrollment figures |
| GET/PUT | `/api/quick-links` | Quick access links |
| GET/POST | `/api/announcements` | News & announcements |
| PUT/DELETE | `/api/announcements/:id` | Update/delete announcement |
| GET/POST | `/api/faculty` | Faculty & staff |
| DELETE | `/api/faculty/:id` | Remove faculty member |
| GET/POST | `/api/opcrf` | OPCRF indicators |
| PUT/DELETE | `/api/opcrf/:id` | Update/delete OPCRF entry |
| POST | `/api/login` | Admin authentication |

> **Auth:** Protected endpoints require the header `x-admin-password: rdcis2025`

---

## 🔒 Changing the Admin Password

Open `server.js` and change line:
```js
const ADMIN_PASSWORD = 'rdcis2025';
```

---

## 🖼 Adding Your School Logo

Replace the `<div class="nav-logo">R</div>` in `index.html` and `admin.html` with:
```html
<img src="images/logo.png" class="nav-logo" alt="School Logo">
```
Place your logo file in the `public/images/` folder.

---

## 🌐 Deploying to the Internet

For hosting this site online, you can use:
- **Railway** (https://railway.app) — free tier available
- **Render** (https://render.com) — free tier available
- **DigitalOcean App Platform**

Set the start command to: `node server.js`
