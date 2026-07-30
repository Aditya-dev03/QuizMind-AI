# QuizMind AI

**AI-driven quiz generation and learning analytics platform.**

QuizMind AI turns any topic or uploaded study material into a structured quiz, then tracks how a learner performs over time so they know exactly what to revisit. It's built as a full-stack web application, with an AI generation layer powered by Google Gemini sitting behind a standard authenticated REST API.

---

## What It Does

Most quiz tools either give you a static question bank or a generic AI chat. QuizMind AI is built around a tighter loop:

1. A user picks a topic (or uploads their own notes/material).
2. Gemini generates a quiz at the requested difficulty and length.
3. The user attempts it, and the result is logged.
4. The dashboard surfaces topic-wise strengths, weaknesses, and history — not just a score.

The goal is closer to a lightweight adaptive-learning tool than a quiz app.


---

## Tech Stack

## Tech Stack

| Layer          | Technology                            |
|----------------|---------------------------------------|
| Frontend       | React, TypeScript, Vite, Tailwind CSS |
| Backend        | Node.js, Express.js                   |
| Database       | MongoDB Atlas                         |
| AI Integration | Google Gemini API                     |
| Authentication | JWT                                   |
| Deployment     | Vercel (frontend), Render (backend)   |

---

## Architecture

Client (React/TS) ──HTTP──> Express API ──> MongoDB Atlas
                                │
                                └──> Google Gemini API (quiz generation)
                                

- Auth is stateless via JWT, validated in Express middleware on protected routes.
- Quiz generation requests are proxied through the backend (the Gemini key never touches the client).
- Quiz attempts, scores, and topic metadata are persisted to MongoDB for the analytics dashboard.

---

## Local Setup

**Requirements:** Node.js 18+, npm, a MongoDB Atlas connection string, a Google Gemini API key.

```bash
git clone https://github.com/Aditya-dev03/QuizMind-AI.git
cd QuizMind-AI
```

Install frontend dependencies:

```bash
npm install
```

Install backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_app_password
```

Run both services (separate terminals):

```bash
# frontend
npm run dev

# backend
cd backend && node server.js
```

---

## Repository Layout

QuizMind-AI/
├── backend/
│   ├── controllers/     # Route handlers
│   ├── middleware/      # Auth, error handling
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API route definitions
│   ├── services/        # Gemini integration, business logic
│   └── server.js
├── public/
├── src/
│   ├── components/
│   ├── contexts/
│   ├── assets/
│   ├── data/
│   └── api.ts
└── package.json

---

## Feature Summary

- AI-generated quizzes on arbitrary topics, with configurable difficulty and length
- Study material upload for AI-assisted question generation
- JWT-based authentication
- Performance dashboard: quiz history, topic-wise breakdowns, trends over time
- Responsive UI across desktop, tablet, and mobile
- Dark mode

---

## Roadmap

- AI study planner
- PDF report export
- Deeper analytics and visualizations
- Leaderboards
- Spaced repetition scheduling
- Personalized topic recommendations

---

## Author

**Aditya Pratap Singh**
[github.com/Aditya-dev03](https://github.com/Aditya-dev03)


 Pratap Singh**
GitHub: [github.com/Aditya-dev03](https://github.com/Aditya-dev03)
