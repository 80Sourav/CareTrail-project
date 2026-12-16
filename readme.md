# 🏥 CareTrail — AI-Powered Healthcare Management

**CareTrail** is a full-stack healthcare management application built using the MERN stack. It helps users manage prescriptions, medicines, appointments, reminders, and medical history in one place.

The application integrates **OCR and Generative AI** to extract information from uploaded prescriptions and provide easy-to-understand medical summaries.

## ✨ Features

- 🔐 **User Authentication** — Secure registration and login using JWT and bcrypt.
- 🤖 **AI Prescription Analysis** — Extract prescription text using Tesseract OCR and analyze it with Gemini AI or Groq.
- 💊 **Medicine Management** — Add, edit, delete, and track medicines and dosages.
- 📅 **Appointment Management** — Schedule and manage doctor appointments.
- ⏰ **Reminders** — Create reminders for medicines, appointments, and refills.
- 🩺 **Medical History** — Maintain allergies, medical conditions, surgeries, and health records.
- 💬 **AI Chat** — Ask questions about uploaded prescriptions.
- 📊 **Dashboard** — View medicine details, health statistics, and upcoming appointments.

## 🛠️ Tech Stack

| Frontend | Backend | Database & Tools |
|---|---|---|
| React.js | Node.js | MongoDB |
| Tailwind CSS | Express.js | Mongoose |
| Vite | JWT & bcryptjs | Tesseract OCR |
| Axios | Multer | Gemini AI & Groq |
| React Router | REST APIs | Git & GitHub |

## 🏗️ Architecture

**React Frontend → Express REST API → Controllers & Services → MongoDB**

Prescription processing:

**Upload Prescription → Multer → Tesseract OCR → Gemini/Groq AI → MongoDB → React UI**

## 📁 Project Structure

- **backend/**
  - `config/` — Database configuration
  - `controllers/` — Request handling and business logic
  - `models/` — Mongoose schemas
  - `routes/` — API endpoints
  - `middleware/` — Authentication, errors, and file uploads
  - `services/` — OCR and AI integration
  - `utils/` — Helper functions
  - `server.js` — Backend entry point
- **frontend/**
  - `src/components/` — Reusable React components
  - `src/pages/` — Application pages
  - `src/context/` — Global state management
  - `src/services/` — Backend API integration
  - `src/hooks/` — Custom React hooks
  - `src/App.jsx` — Application routing
  - `src/main.jsx` — Frontend entry point

## ⚙️ Installation (Node.js 24)

**1. Clone the repository**

```bash
git clone https://github.com/80Sourav/CareTrail-project.git
cd CareTrail-project
```

**2. Backend Setup**

`cd backend`

`npm ci`

Create a `.env` file inside `backend` and configure:

- `PORT=5000`
- `MONGO_URI=your_mongodb_connection_string`
- `JWT_SECRET=your_secure_jwt_secret`
- `GEMINI_API_KEY=your_gemini_api_key`
- `GROQ_API_KEY=your_groq_api_key` (optional alternative)

Set at least one provider key to enable analysis and chat. Omit unused keys. The backend tries Gemini first and Groq second. The optional `GEMINI_MODEL` and `GROQ_MODEL` settings override the defaults in `services/aiService.js`.

Run `node testGemini.js` from `backend` to check each configured provider with a synthetic document and a chat question. This uses two API calls per configured provider. Keep keys in the backend environment only.

Without a working provider, CareTrail still saves the file and any text read by OCR. The UI reports unavailable analysis and no medicine is added. PDF uploads are stored for viewing. Upload a clear image for OCR.

Use a private, persistent `JWT_SECRET` to keep sessions valid across restarts. Production requires at least 32 characters. Only development can use a temporary key.

Start the backend:

`npm run dev`

**3. Frontend Setup**

Open another terminal:

`cd frontend`

`npm ci`

Create `frontend/.env` with:

`VITE_API_URL=/api`

Start the frontend:

`npm run dev`

Open **http://localhost:3000** in your browser.

## Deploying a portfolio demo

Use synthetic records. Review privacy, provider data handling and retention before handling real health data. Keep secrets in the backend environment. Never commit uploads or credentials.

1. Configure MongoDB with a dedicated database user and allow access from the API host. The API exits if it cannot connect at startup. Set the health check to `/api/health` (503 during outages).
2. For a Render web service use root `backend`, Node 24, build `npm ci` and start `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, a persistent random `JWT_SECRET` (generate with `openssl rand -hex 32`) and `FRONTEND_URL` to the exact HTTPS frontend origin without a trailing slash. Let the host supply PORT. Set optional AI keys here only.
3. For Vercel use root `frontend`, Node 24, build `npm run build` and output `dist`. Set `VITE_API_URL=https://your-api-host.example/api` before building. The default `/api` needs a same-origin proxy. The included rewrite supports direct visits to client routes. Confirm the final frontend origin matches the backend setting.
4. Configure `TRUST_PROXY_HOPS` only after checking the proxy chain. For one trusted proxy that overwrites forwarded headers use `1`. An incorrect count can group clients together or trust unverified addresses. Login and registration share 20 requests per IP per 15 minutes. Each user gets 10 uploads and 30 chat requests per 15 minutes. Limits reset on restart and apply per process. Use a shared store before scaling out.
5. Verify login, refresh a nested route, upload a sample, open it after restarting the API and delete it. Run `npm test` in backend for mocked AI tests. With disposable local MongoDB on port 27017, set `TEST_LOCAL_MONGO=1` for integration tests. They create and remove a unique test database.

### File storage and upgrades

New images and PDFs (up to 10 MB) are embedded in their MongoDB record. Only the authenticated owner can retrieve the original. Monitor database storage and memory use. Deleting a prescription removes linked chat and medicine records before removing the document and its bytes. Backups have their own retention policy.

For existing local uploads, back up the database and uploads, pause writes, then run `node migrateUploads.js` in the original backend directory with the matching MONGO_URI before moving hosts. The script copies missing originals and reports skipped IDs. Verify copies and securely retire the old disk files separately. Missing files and previously orphaned uploads cannot be recovered or matched automatically. Without migration, legacy files require the original uploads directory.

## 🚀 Future Improvements

- Real-time medicine notifications
- Improved PDF and handwritten prescription recognition
- Doctor and patient role management
- Automated deployment

## 👨‍💻 Developer

**80Sourav**

GitHub: https://github.com/80Sourav

---

*⚕️ Disclaimer: CareTrail is an educational project. AI-generated medical information may contain errors and must not replace professional medical advice.*

**Made with ❤️ using the MERN Stack and AI.**