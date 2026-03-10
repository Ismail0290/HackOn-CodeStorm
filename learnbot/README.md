# 🤖 LearnBot AI — Personalized AI Learning Chatbot

An AI-powered personalized learning chatbot that adapts to your pace. Built for hackathon PS001.

## ✨ Features

- **Adaptive Quizzes** — AI grades your answers and adjusts difficulty (easy → medium → hard)
- **AI Chat Tutor** — Ask LearnBot anything about Python, Math, or Science
- **Gamification** — Earn points, unlock badges, maintain streaks
- **Global Leaderboard** — Compete with other students
- **Progress Dashboard** — Track per-topic accuracy and recent activity
- **Persistent Storage** — Everything saved in Supabase (PostgreSQL)

## 🛠 Tech Stack

| Layer     | Technology                          |
|-----------|-------------------------------------|
| Frontend  | React + Vite + Tailwind CSS         |
| Backend   | Python FastAPI + Uvicorn            |
| Database  | Supabase (PostgreSQL)               |
| AI Brain  | Ollama (Mistral 7B, local)          |
| Font      | Google Fonts — Sora                 |

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **Ollama** installed ([ollama.com](https://ollama.com))
- **Supabase** account ([supabase.com](https://supabase.com))

## 🚀 Setup Instructions

### 1. Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase_schema.sql`
3. Go to **Settings → API** and copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon/public key** (for frontend)
   - **service_role key** (for backend)

### 2. Ollama Setup

```bash
# Install Ollama (if not installed)
curl -fsSL https://ollama.com/install.sh | sh

# Pull the Mistral model
ollama pull mistral

# Start Ollama server (runs on http://localhost:11434)
ollama serve
```

### 3. Backend Setup

```bash
cd learnbot/backend

# Edit .env with your Supabase credentials
# SUPABASE_URL=https://your-project.supabase.co
# SUPABASE_SERVICE_KEY=your_service_role_key
# OLLAMA_URL=http://localhost:11434

# Install dependencies
pip install -r requirements.txt

# Start the server
uvicorn main:app --reload --port 8000
```

### 4. Frontend Setup

```bash
cd learnbot/frontend

# Edit .env with your Supabase credentials
# VITE_SUPABASE_URL=https://your-project.supabase.co
# VITE_SUPABASE_ANON_KEY=your_anon_key
# VITE_API_URL=http://localhost:8000

# Install dependencies
npm install

# Start the dev server
npm run dev
```

### 5. Open the App

Visit [http://localhost:5173](http://localhost:5173) in your browser.

## 🧠 How Adaptive AI Works

1. After every answer, the backend fetches the student's **last 5 answers**
2. Calculates `correct_percentage = correct / total`
3. **≥ 80%** → Level UP (easy → medium → hard)
4. **< 50%** → Level DOWN (hard → medium → easy)
5. Otherwise → Stay at current level
6. AI grading uses Ollama Mistral to score answers 0-10

## 🏅 Badge System

| Badge          | Requirement                        |
|----------------|------------------------------------|
| 🎯 First Step  | Answer your first question         |
| 🔥 On Fire     | 10 correct answers                 |
| ⚡ Streak King | 5 correct in a row                 |
| 💯 Century Club| Earn 100 points                    |
| 🏆 Topic Master| 20 correct answers total           |
| 💎 Hard Mode   | Correct answer on hard difficulty  |
| 🌟 Comeback Kid| 3 correct after failing            |

## 📁 Project Structure

```
learnbot/
├── backend/
│   ├── main.py              # FastAPI server with all endpoints
│   ├── requirements.txt     # Python dependencies
│   └── .env                 # Backend secrets
├── frontend/
│   ├── index.html           # HTML entry + Sora font
│   ├── vite.config.js       # Vite configuration
│   ├── tailwind.config.js   # Tailwind theme + animations
│   ├── postcss.config.js    # PostCSS plugins
│   ├── package.json         # Node dependencies
│   ├── .env                 # Frontend env vars
│   └── src/
│       ├── main.jsx         # React entry
│       ├── App.jsx          # Root component + routing
│       ├── index.css        # Tailwind directives + global styles
│       ├── supabaseClient.js# Supabase client init
│       └── components/
│           ├── Login.jsx    # Student login/register
│           ├── Sidebar.jsx  # Navigation + badges
│           ├── Quiz.jsx     # Quiz with AI grading
│           ├── ChatTutor.jsx# AI chat interface
│           ├── Progress.jsx # Stats dashboard
│           ├── Leaderboard.jsx # Global ranking
│           └── BadgePopup.jsx  # Badge unlock animation
├── supabase_schema.sql      # Database schema
└── README.md
```

## 📡 API Endpoints

| Method | Endpoint                          | Description                     |
|--------|-----------------------------------|---------------------------------|
| POST   | `/student/register`               | Register/login by name          |
| GET    | `/student/{id}`                   | Get student details             |
| GET    | `/question/{topic}/{difficulty}`  | Get a random quiz question      |
| POST   | `/answer/submit`                  | Submit & grade with AI          |
| POST   | `/chat`                           | Chat with AI tutor              |
| GET    | `/chat/history/{id}/{topic}`      | Fetch chat history              |
| GET    | `/leaderboard`                    | Top 10 students                 |
| GET    | `/progress/{id}`                  | Per-topic stats                 |

---

Built with ❤️ for Hackathon PS001
