# Requirements — CoreInventory

## System Requirements

| Requirement | Version | Download |
|-------------|---------|----------|
| **Node.js** | v18 or newer | https://nodejs.org |
| **npm** | v9+ (comes with Node.js) | — |
| **OS** | Windows / macOS / Linux | — |
| **Browser** | Chrome, Edge, Firefox (latest) | — |
| **Internet** | Required (for MongoDB Atlas cloud DB) | — |

---

## Backend Dependencies (`/backend`)

| Package | Version | Purpose |
|---------|---------|---------|
| express | ^5.2.1 | Web server / API framework |
| mongoose | ^9.3.0 | MongoDB ORM |
| bcryptjs | ^3.0.3 | Password hashing |
| jsonwebtoken | ^9.0.3 | Authentication tokens (JWT) |
| nodemailer | ^8.0.2 | Email sending for OTP |
| dotenv | ^17.3.1 | Load environment variables |
| cors | ^2.8.6 | Allow cross-origin requests |
| nodemon | ^3.1.14 | Auto-restart server during dev |

> Install with: `cd backend && npm install`

---

## Frontend Dependencies (`/frontend`)

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^19.2.4 | UI framework |
| react-dom | ^19.2.4 | React DOM rendering |
| react-router-dom | ^7.13.1 | Client-side routing |
| axios | ^1.13.6 | HTTP requests to backend |
| tailwindcss | ^4.2.1 | Utility-first CSS framework |
| recharts | ^3.8.0 | Charts and graphs |
| lucide-react | ^0.577.0 | Icon library |
| jspdf | ^4.2.0 | PDF generation |
| jspdf-autotable | ^5.0.7 | Table plugin for jsPDF |
| react-hot-toast | ^2.6.0 | Toast notifications |
| clsx | ^2.1.1 | Conditional className utility |

> Install with: `cd frontend && npm install`

---

## Environment Variables (`/backend/.env`)

The `.env` file is **already included** in the zip. It contains:

```
PORT=5000
MONGODB_URI=<MongoDB Atlas connection string>
JWT_SECRET=<secret key>
EMAIL_USER=<Gmail address for OTPs>
EMAIL_PASS=<Gmail App Password>
```

> No changes needed unless you want to use your own database or email.

---

## Network Requirements

- Port **5000** must be free (backend API)
- Port **5173** must be free (frontend dev server)
- Outbound internet access to `*.mongodb.net` (MongoDB Atlas)
- Outbound internet access to `smtp.gmail.com:587` (email OTP)

---

## MongoDB IP Whitelist

If you cannot connect to the database, contact the project owner to whitelist your IP address on MongoDB Atlas, or set the Atlas access to `0.0.0.0/0` (allow all IPs).
