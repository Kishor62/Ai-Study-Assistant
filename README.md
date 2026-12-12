# AI Study Assistant

An AI-powered study platform for Indian students. Upload a textbook PDF and get structured notes, practice quizzes, an AI tutor and progress tracking, in English, Hindi or Hinglish.

Built solo for **Rack It Up 2026 Hackathon**.

| | |
|---|---|
| **Live demo** | https://YOUR-APP.vercel.app |
| **Demo video** | https://YOUR-VIDEO-LINK |
| **Backend API** | https://YOUR-API.onrender.com/api/health |

> The backend runs on Render's free tier and sleeps when idle. The first request after inactivity can take about 50 seconds. Please wait for the "AI Online" badge in the top bar.

---

## The Problem

Millions of students in India study from dense PDFs and textbooks (NCERT, state boards, JEE/NEET material, university notes). Revising from them is slow:

- Making notes by hand takes hours.
- There is no easy way to test yourself on the exact chapter you just read.
- Most AI tools answer from general knowledge, not from the student's own material.
- Most tools are English-first, while a large share of students study in Hindi or mix Hindi and English.

## The Solution

AI Study Assistant turns a student's own PDF into a complete revision workflow:

1. **Upload** a chapter PDF.
2. **Generate notes** (short or detailed, English or Hindi) with exam-focused key topics.
3. **Take a quiz** at easy, medium or hard level and see which topics are weak.
4. **Ask the AI tutor** questions grounded in the uploaded material.
5. **Plan and track** study sessions, tasks and goals, then review analytics.

---

## Features

### AI Dashboard
- Total study time, studied today, notes generated, quiz average
- Daily study goal with progress bar (editable)
- Log study sessions by subject
- Recent activity feed

### PDF Upload and Text Extraction
- Drag-and-drop upload with client-side checks
- Server-side validation: size limit (10 MB), MIME type, and PDF "magic bytes" check
- Text extraction and cleanup
- Detects garbled text (common with older Hindi fonts) and the scanned-PDF case, and warns the user honestly instead of sending bad text to the AI

### AI Notes Generator
- Short or detailed notes
- English or Hindi output
- Sections with bullet points, summary, and important exam topics
- Copy to clipboard and download as `.txt`
- History of the last 20 notes (re-open or delete)

### AI Quiz Generator
- Easy, medium and hard difficulty; 5, 10 or 15 questions; English or Hindi
- Instant answer checking with explanations
- Options are shuffled on the server (AI models tend to put answers in the first positions)
- Result analysis: score, topic-wise accuracy, weak topics, review of mistakes
- Retry the same quiz with options re-shuffled, without a new API call

### AI Study Chat
- Answers grounded in the uploaded material; says clearly when something is not in it
- Simple or step-by-step explanation modes
- English, Hindi or Hinglish
- Suggested follow-up questions after each answer

### Study Planner
- Tasks with subject, due date and priority
- Today / Upcoming / Overdue / Completed filters
- Progress tracking

### Learning Analytics
- Study time per day and per subject
- Quiz score trend
- Weakest topics to revise
- Task completion rate

### Optional Sign-in
- Email/password and Google sign-in, stored in MongoDB
- Every feature also works as a guest ("Continue as guest")

### UI/UX
- Responsive layout (desktop, tablet, mobile) with sidebar and top bar
- Light and dark mode (remembered, no flash on load)
- Loading skeletons, empty states, error messages and toast notifications

> **Note on data storage:** study data (sessions, notes, quiz results, tasks, chat) is saved in the user's **browser (localStorage)**. Signing in identifies the user but does not sync study data across devices yet. See [Future Scope](#future-scope).

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), JavaScript, Tailwind CSS v4, React Router, Lucide icons, react-hot-toast |
| Backend | Node.js, Express (REST API, ES modules) |
| AI | Google Gemini API via `@google/genai` (structured JSON output) |
| Database | MongoDB Atlas (users only) via Mongoose |
| Auth | bcryptjs, JSON Web Tokens, Google Identity Services |
| PDF | multer (memory storage), pdf-parse |
| Deployment | Vercel (frontend), Render (backend), GitHub |

---

## Architecture

```
React frontend (Vercel)  ──HTTPS / JSON──▶  Express API (Render)  ──server-side──▶  Gemini API
   UI, routing, charts                       validation, PDF text,                    (API key never
   localStorage for study data               prompts, rate limits, auth               leaves the server)
                                                    │
                                                    ▼
                                             MongoDB Atlas (users)
```

**Backend request flow:** `routes → controllers → services`, with prompts in `prompts/`. All AI calls go through one helper (`generateStructured`) that handles the Gemini call, retries on temporary 500/503 errors, friendly error messages, and JSON parsing. AI output is sanitized before being returned, the same way user input is.

### Folder Structure

```
ai-study-assistant/
├── client/
│   └── src/
│       ├── components/    reusable UI (Card, Button, Input, quiz/, notes/, chat/, planner/ ...)
│       ├── layouts/       DashboardLayout (sidebar + top bar)
│       ├── pages/         Dashboard, Notes, Quiz, Chat, Planner, Analytics, Login, Signup
│       ├── hooks/         useTheme ...
│       ├── context/       AuthContext
│       ├── services/      api.js, storage.js, stats.js
│       └── utils/
└── server/
    └── src/
        ├── routes/  controllers/  services/  prompts/
        ├── middleware/    upload, validate, rateLimiter, auth, errorHandler
        ├── models/        User
        ├── config/        gemini, db, limits
        └── utils/
```

### API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Server status |
| POST | `/api/pdf/extract` | PDF upload → extracted text |
| POST | `/api/notes` | Text → structured notes |
| POST | `/api/quiz` | Text → MCQs |
| POST | `/api/chat` | Question + material → answer and follow-ups |
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Email/password login |
| POST | `/api/auth/google` | Google sign-in |
| GET | `/api/auth/me` | Current user |

---

## Security

- **API keys stay on the server.** Gemini keys, the database URI and the JWT secret live in environment variables. `.env` files are git-ignored.
- **PDF validation:** size limit, MIME type check, and `%PDF-` signature check (a renamed `.exe` is rejected). Files are processed in memory and never written to disk.
- **Input validation:** allowlists for modes, difficulty, language and counts; length limits on all text.
- **Prompt-injection hardening:** study material is wrapped in tags and the model is told to treat it as data, not instructions.
- **Rate limiting** on all API routes, with stricter limits for uploads, AI calls and auth.
- **CORS** restricted to the configured frontend origins; `helmet` security headers.
- **Passwords** are hashed with bcrypt (cost 12). Google ID tokens are verified server-side against the configured client ID.
- **Errors:** expected errors show friendly messages; unexpected errors are logged on the server and return a generic message.

---

## Run Locally

### Prerequisites
- Node.js 20 or newer
- A [Gemini API key](https://aistudio.google.com)
- (Optional, for sign-in) a MongoDB Atlas cluster and a Google OAuth Client ID

### 1. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/ai-study-assistant.git
cd ai-study-assistant

cd server && npm install
cd ../client && npm install
```

### 2. Environment variables

**`server/.env`** (copy from `server/.env.example`)

```dotenv
PORT=5000
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash

# Optional: only needed for sign-in
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=a_random_string_of_at_least_32_characters
GOOGLE_CLIENT_ID=your_google_client_id
```

`CLIENT_URL` accepts several origins separated by commas, for example `http://localhost:5173,https://your-app.vercel.app`.

**`client/.env`** (copy from `client/.env.example`)

```dotenv
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

Without the MongoDB and Google variables the app still runs: sign-in shows as unavailable and every other feature works as a guest.

### 3. Start

```bash
# terminal 1
cd server && npm run dev

# terminal 2
cd client && npm run dev
```

Open http://localhost:5173. The top bar shows **AI Online** when the frontend can reach the backend.

---

## Deployment

**Backend (Render):** Web Service, root directory `server`, build `npm install`, start `npm start`, health check path `/api/health`. Set all server environment variables; set `CLIENT_URL` to the Vercel URL.

**Frontend (Vercel):** root directory `client`, framework Vite. Set `VITE_API_URL` to the Render URL (and `VITE_GOOGLE_CLIENT_ID` if using Google sign-in). `client/vercel.json` rewrites all routes to `index.html` so page refreshes on `/quiz` and similar routes work.

For Google sign-in, add the Vercel URL to **Authorized JavaScript origins** in the Google Cloud console.

---

## Known Limitations

Being upfront about what this MVP does not do yet:

- **Study data is stored per browser** (localStorage), not in the database.
- **Scanned PDFs are not supported** (no OCR). The app detects them and asks for a text-based PDF.
- **Some Hindi PDFs extract badly** when they use old non-Unicode fonts. The app detects this and warns the user.
- Only the first ~50,000 characters of a document are used; very large books should be uploaded chapter by chapter.
- AI answers can be wrong. The app shows a reminder to verify with the textbook.
- Quiz answers are sent to the browser with the questions so checking is instant. This is acceptable for self-practice, but not for a graded exam.
- The auth token is kept in localStorage for simplicity. A production version should use httpOnly cookies.
- The free-tier backend sleeps when idle, and the free Gemini quota is limited.
- The Gemini free tier may use submitted content to improve Google's products, so avoid uploading personal or sensitive documents.

---

## Future Scope

- Sync study data to MongoDB for signed-in users, across devices
- Vision-based reading of scanned and Hindi-font PDFs (AI reads the page as an image)
- Spaced-repetition flashcards from weak topics
- Support for more Indian languages
- Exam-specific modes (CBSE, JEE, NEET) with previous-year-style questions
- Export notes as PDF; share a quiz with classmates
- Teacher dashboard for classrooms

---

## Built With

Built solo during Rack It Up 2026, with AI-assisted development using Claude and OxCode as coding aids. All architecture decisions, testing and integration were reviewed by the author.

## License

MIT