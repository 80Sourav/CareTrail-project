# 🏥 CareTrail — AI-Powered Healthcare Management

**CareTrail** is a full-stack healthcare management application built using the MERN stack. It helps users manage prescriptions, medicines, appointments, reminders, and medical history in one place.

The application integrates **OCR and Generative AI** to extract information from uploaded prescriptions and provide easy-to-understand medical summaries.

## 🌐 Live Demo

- **Frontend / App:** [CareTrail - Prescription & Healthcare Assistant](https://caretrail-c1to.onrender.com/)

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

## ⚙️ Installation

Use Node.js 24 and a running MongoDB instance.

**1. Clone the repository**

```bash
git clone https://github.com/80Sourav/CareTrail-project.git
cd CareTrail-project
```

**2. Backend Setup**

`cd backend`

`npm ci`

Copy `backend/.env.example` to `backend/.env` and configure the following values.

- `PORT=5000`
- `FRONTEND_URL=http://localhost:3000`
- `MONGO_URI=your_mongodb_connection_string`
- `JWT_SECRET=your_secure_jwt_secret`
- `GEMINI_API_KEY=your_gemini_api_key`
- `GROQ_API_KEY=your_groq_api_key` (optional alternative)

Set at least one provider key to enable analysis and chat. Omit unused keys. The backend tries Gemini first and Groq second. The optional `GEMINI_MODEL` and `GROQ_MODEL` settings override the defaults in `services/aiService.js`.

Run `node testGemini.js` from `backend` to check each configured provider with a synthetic document and a chat question. This uses two API calls per configured provider. Keep keys in the backend environment only.

Without a working provider, CareTrail still saves the file and any text read by OCR. The UI reports unavailable analysis and no medicine is added. PDF uploads are stored for viewing. Upload a clear image for OCR.

Use a private, persistent `JWT_SECRET` to keep sessions valid across restarts. Local development permits a temporary key. Production requires a configured secret.

Start the backend:

`npm run dev`

**3. Frontend Setup**

Open another terminal:

`cd frontend`

`npm ci`

Create `frontend/.env` with:

`VITE_API_URL=http://localhost:5000/api`

Start the frontend:

`npm run dev`

Open **http://localhost:3000** in your browser.

## Deploying a portfolio demo on Render

Use Node.js 24 for both services. Create a **Web Service** for the API and a **Static Site** for the frontend from the same branch.

| Setting | API | Frontend |
| --- | --- | --- |
| Root directory | `backend` | `frontend` |
| Build command | `npm ci --omit=dev` | `npm ci --include=dev && npm run build` |
| Start command | `npm start` | — |
| Publish directory | — | `dist` |
| Health check path | `/api/health` | — |

1. Set the backend's `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL`. Use the static site's origin, such as `https://caretrail-example.onrender.com`, without a page path. Generate a private secret once with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Keep this value stable. Render supplies `PORT`.
2. Allow the API service's outbound IP ranges in Atlas and give its database user read/write access to the CareTrail database. Add optional AI keys only on the API service.
3. On the static site, set `VITE_API_URL` to the API URL including `/api`, for example `https://caretrail-api-example.onrender.com/api`. Rebuild after changing it. Add a **Rewrite** from `/*` to `/index.html` so refreshing a React route works.
4. Check `/api/health`. Startup requires MongoDB and the health endpoint returns 503 if its database check fails. Test sign-up, login, upload, refresh and deletion using synthetic data.

### File storage and upgrades

New uploads (up to 10 MB each) count toward MongoDB storage. The API saves the original with its prescription, excludes the bytes from JSON, and checks the owner's JWT at `GET /api/prescriptions/:id/file`. There is no public uploads directory. English OCR runs locally. When enabled, AI features send extracted text and chat context to the configured providers.

**Upgrading an existing installation** — Back up the database and local files first. Stop the old server. On the machine with the original `backend/uploads` folder, use the updated backend dependencies and point `MONGO_URI` at the corresponding database. From `backend`, run `node scripts/migrateUploads.js`. It copies recognized originals into existing records, skips already migrated records and leaves local files intact. Verify owner access before securely retiring old copies. Missing files cannot be recovered from database paths alone. Unmigrated records still show their metadata.

### Verification

From `backend`, run `npm test`. To include the integration test, set `TEST_MONGO_PORT` to the port of a local MongoDB instance before running the tests. The test creates and removes its own temporary database on 127.0.0.1. AI tests use simulated provider replies. From `frontend`, run `npm run build`.

Use synthetic records for public demos. Never commit credentials, private documents or environment files containing secrets. CareTrail is an educational project and has not been assessed for handling real patient data.

## 🚀 Future Improvements

- Real-time medicine notifications
- Improved PDF and handwritten prescription recognition
- Doctor and patient role management
- Automated testing and deployment

## 👨‍💻 Developer

**80Sourav**

GitHub: https://github.com/80Sourav

---

*⚕️ Disclaimer: CareTrail is an educational project. AI-generated medical information may contain errors and must not replace professional medical advice.*

**Made with ❤️ using the MERN Stack and AI.**