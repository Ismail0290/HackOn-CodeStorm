import os
import json
import random
import httpx
from typing import Optional
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

# ─── Init ────────────────────────────────────────────────────────────────────

app = FastAPI(title="LearnBot AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY", "")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ─── Pydantic Models ────────────────────────────────────────────────────────

class RegisterRequest(BaseModel):
    name: str

class AnswerSubmit(BaseModel):
    student_id: str
    topic: str
    question: str
    student_answer: str
    difficulty: str

class ChatRequest(BaseModel):
    student_id: str
    message: str
    topic: str

# ─── Question Bank ───────────────────────────────────────────────────────────

TOPICS = {
    "Python": {
        "easy": [
            "What is a variable in Python?",
            "What does the print() function do?",
            "How do you create a list in Python?",
            "What is the difference between = and ==?",
            "How do you write a comment in Python?"
        ],
        "medium": [
            "What is a lambda function and when would you use it?",
            "Explain list comprehension with an example.",
            "What is a decorator in Python?",
            "What is the difference between *args and **kwargs?",
            "Explain the difference between deep copy and shallow copy."
        ],
        "hard": [
            "Explain Python metaclasses and their use cases.",
            "What is the Global Interpreter Lock (GIL) and why does it matter?",
            "How does asyncio work in Python? Explain the event loop.",
            "What are Python descriptors and how do __get__ and __set__ work?",
            "Explain how Python's memory management and garbage collection works."
        ]
    },
    "Math": {
        "easy": [
            "What is 15% of 200?",
            "What is the square root of 169?",
            "Solve: 3x = 27. What is x?",
            "What is the area of a rectangle with length 8 and width 5?",
            "What is the value of 2 to the power of 8?"
        ],
        "medium": [
            "Solve the quadratic: x² - 5x + 6 = 0",
            "What is the derivative of f(x) = 3x³ + 2x²?",
            "Find the area of a circle with radius 7. Use π = 3.14159",
            "What is the sum of the first 20 natural numbers?",
            "Simplify: (2x³y²)/(4xy⁵)"
        ],
        "hard": [
            "Integrate f(x) = x³ + 3x² - 2x + 1 from 0 to 4",
            "Prove that the square root of 2 is irrational.",
            "What is Euler's identity and why is it considered beautiful?",
            "Solve the differential equation: dy/dx = 2xy, y(0) = 1",
            "What is the Fundamental Theorem of Calculus? State both parts."
        ]
    },
    "Science": {
        "easy": [
            "What is photosynthesis and where does it occur?",
            "What planet is closest to the Sun?",
            "What is the chemical formula for water?",
            "What are the three states of matter?",
            "What force keeps planets in orbit around the Sun?"
        ],
        "medium": [
            "Explain Newton's Second Law of Motion with a formula.",
            "What is the speed of light in a vacuum?",
            "What is DNA and what information does it carry?",
            "Explain the difference between mitosis and meiosis.",
            "What is the law of conservation of energy?"
        ],
        "hard": [
            "Explain quantum entanglement and its implications.",
            "What is the Heisenberg Uncertainty Principle? State it mathematically.",
            "Describe how CRISPR-Cas9 gene editing works.",
            "Explain the theory of general relativity in terms of spacetime curvature.",
            "What is entropy and how does the Second Law of Thermodynamics define it?"
        ]
    }
}

# ─── Badge Definitions ───────────────────────────────────────────────────────

BADGES = [
    {"id": "first_answer",  "name": "First Step",    "icon": "🎯", "desc": "Answered your first question"},
    {"id": "ten_correct",   "name": "On Fire",       "icon": "🔥", "desc": "Got 10 correct answers"},
    {"id": "streak_5",      "name": "Streak King",   "icon": "⚡", "desc": "5 correct in a row"},
    {"id": "hundred_pts",   "name": "Century Club",  "icon": "💯", "desc": "Earned 100 points"},
    {"id": "topic_master",  "name": "Topic Master",  "icon": "🏆", "desc": "20 correct answers total"},
    {"id": "hard_mode",     "name": "Hard Mode",     "icon": "💎", "desc": "Answered a hard question correctly"},
    {"id": "comeback",      "name": "Comeback Kid",  "icon": "🌟", "desc": "Got 3 correct after failing"}
]


# ─── Helper: Call Ollama ─────────────────────────────────────────────────────

async def call_ollama(system_prompt: str, user_prompt: str) -> str:
    """Call Ollama Mistral model with a 30-second timeout."""
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                f"{OLLAMA_URL}/api/chat",
                json={
                    "model": "mistral",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "stream": False
                }
            )
            response.raise_for_status()
            data = response.json()
            return data.get("message", {}).get("content", "")
    except httpx.TimeoutException:
        return '{"error": "AI took too long to respond. Please try again."}'
    except Exception as e:
        return f'{{"error": "AI service unavailable: {str(e)}"}}'


# ─── Helper: Check & Award Badges ────────────────────────────────────────────

def check_badges(student: dict, is_correct: bool, difficulty: str) -> list:
    """Check if student earned any new badges. Returns list of new badges."""
    current_badges = student.get("badges", [])
    current_badge_ids = [b["id"] for b in current_badges]
    new_badges = []

    points = student.get("points", 0)
    correct_total = student.get("correct_total", 0)
    streak = student.get("streak", 0)

    # First Answer
    if "first_answer" not in current_badge_ids:
        new_badges.append(next(b for b in BADGES if b["id"] == "first_answer"))

    # 10 correct
    if "ten_correct" not in current_badge_ids and correct_total >= 10:
        new_badges.append(next(b for b in BADGES if b["id"] == "ten_correct"))

    # Streak 5
    if "streak_5" not in current_badge_ids and streak >= 5:
        new_badges.append(next(b for b in BADGES if b["id"] == "streak_5"))

    # 100 points
    if "hundred_pts" not in current_badge_ids and points >= 100:
        new_badges.append(next(b for b in BADGES if b["id"] == "hundred_pts"))

    # Topic master (20 correct total)
    if "topic_master" not in current_badge_ids and correct_total >= 20:
        new_badges.append(next(b for b in BADGES if b["id"] == "topic_master"))

    # Hard mode — correct answer on hard difficulty
    if "hard_mode" not in current_badge_ids and difficulty == "hard" and is_correct:
        new_badges.append(next(b for b in BADGES if b["id"] == "hard_mode"))

    # Comeback kid — streak of 3 after having a streak of 0
    if "comeback" not in current_badge_ids and streak >= 3:
        new_badges.append(next(b for b in BADGES if b["id"] == "comeback"))

    return new_badges


# ─── Helper: Adaptive Difficulty ──────────────────────────────────────────────

def compute_new_level(current_level: str, recent_answers: list) -> str:
    """Compute new difficulty level based on last 5 answers."""
    if not recent_answers:
        return current_level

    correct_count = sum(1 for a in recent_answers if a.get("correct"))
    total = len(recent_answers)
    pct = correct_count / total

    levels = ["easy", "medium", "hard"]
    idx = levels.index(current_level)

    if pct >= 0.80 and idx < 2:
        return levels[idx + 1]
    elif pct < 0.50 and idx > 0:
        return levels[idx - 1]
    return current_level


# ═══════════════════════════════════════════════════════════════════════════════
# ROUTES
# ═══════════════════════════════════════════════════════════════════════════════

@app.get("/")
async def root():
    return {"message": "LearnBot AI Backend is running 🤖"}


# ─── Student Registration ────────────────────────────────────────────────────

@app.post("/student/register")
async def register_student(req: RegisterRequest):
    try:
        # Check if student exists
        result = supabase.table("students").select("*").eq("name", req.name).execute()
        if result.data and len(result.data) > 0:
            return result.data[0]

        # Create new student
        new_student = supabase.table("students").insert({"name": req.name}).execute()
        return new_student.data[0]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/student/{student_id}")
async def get_student(student_id: str):
    try:
        result = supabase.table("students").select("*").eq("id", student_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Student not found")
        return result.data[0]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Question ────────────────────────────────────────────────────────────────

@app.get("/question/{topic}/{difficulty}")
async def get_question(topic: str, difficulty: str):
    if topic not in TOPICS:
        raise HTTPException(status_code=400, detail=f"Invalid topic: {topic}")
    if difficulty not in TOPICS[topic]:
        raise HTTPException(status_code=400, detail=f"Invalid difficulty: {difficulty}")

    questions = TOPICS[topic][difficulty]
    question = random.choice(questions)
    return {"topic": topic, "difficulty": difficulty, "question": question}


# ─── Answer Submission & Grading ──────────────────────────────────────────────

@app.post("/answer/submit")
async def submit_answer(req: AnswerSubmit):
    try:
        # 1. Grade with Ollama
        system_prompt = (
            "You are a strict but encouraging teacher grading a student's answer.\n"
            f"Topic: {req.topic}, Difficulty: {req.difficulty}\n"
            f"Question: {req.question}\n"
            f"Student Answer: {req.student_answer}\n\n"
            "Grade this answer and respond ONLY with valid JSON, no markdown:\n"
            '{"correct": true or false, "score": integer 0-10, '
            '"feedback": "brief encouraging 1-sentence feedback", '
            '"explanation": "correct answer explained in 2 sentences", '
            '"hint_for_next": "one tip to improve"}'
        )

        ai_response = await call_ollama(system_prompt, req.student_answer)

        # Parse AI response
        try:
            # Try to extract JSON from the response
            cleaned = ai_response.strip()
            # Remove markdown code fences if present
            if cleaned.startswith("```"):
                cleaned = cleaned.split("\n", 1)[-1]
                cleaned = cleaned.rsplit("```", 1)[0]
            cleaned = cleaned.strip()
            grade = json.loads(cleaned)
        except json.JSONDecodeError:
            # Fallback grading
            grade = {
                "correct": False,
                "score": 3,
                "feedback": "The AI had trouble grading. Your answer has been recorded.",
                "explanation": "Please review the topic material and try again.",
                "hint_for_next": "Try to be more specific in your answer."
            }

        is_correct = grade.get("correct", False)
        score = min(max(int(grade.get("score", 0)), 0), 10)
        points_earned = score * 10

        # 2. Save answer to Supabase
        supabase.table("answers").insert({
            "student_id": req.student_id,
            "topic": req.topic,
            "question": req.question,
            "student_answer": req.student_answer,
            "correct": is_correct,
            "difficulty": req.difficulty,
            "points_earned": points_earned
        }).execute()

        # 3. Fetch student
        student_result = supabase.table("students").select("*").eq("id", req.student_id).execute()
        if not student_result.data:
            raise HTTPException(status_code=404, detail="Student not found")
        student = student_result.data[0]

        # 4. Update streak & correct_total
        new_streak = (student["streak"] + 1) if is_correct else 0
        new_correct = student["correct_total"] + (1 if is_correct else 0)
        new_points = student["points"] + points_earned

        # 5. Adaptive difficulty — last 5 answers
        recent = supabase.table("answers") \
            .select("correct") \
            .eq("student_id", req.student_id) \
            .order("created_at", desc=True) \
            .limit(5) \
            .execute()
        new_level = compute_new_level(student["level"], recent.data)
        level_changed = new_level != student["level"]

        # 6. Check badges
        temp_student = {
            **student,
            "points": new_points,
            "correct_total": new_correct,
            "streak": new_streak
        }
        new_badges = check_badges(temp_student, is_correct, req.difficulty)
        all_badges = student.get("badges", []) + new_badges

        # 7. Update student in Supabase
        supabase.table("students").update({
            "points": new_points,
            "streak": new_streak,
            "correct_total": new_correct,
            "level": new_level,
            "badges": all_badges
        }).eq("id", req.student_id).execute()

        # 8. Fetch updated student
        updated = supabase.table("students").select("*").eq("id", req.student_id).execute()

        return {
            "grade": grade,
            "points_earned": points_earned,
            "new_level": new_level,
            "level_changed": level_changed,
            "new_badges": new_badges,
            "student": updated.data[0] if updated.data else temp_student
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Chat Tutor ──────────────────────────────────────────────────────────────

@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        # Fetch student info
        student_result = supabase.table("students").select("*").eq("id", req.student_id).execute()
        if not student_result.data:
            raise HTTPException(status_code=404, detail="Student not found")
        student = student_result.data[0]

        system_prompt = (
            "You are LearnBot, an enthusiastic and encouraging AI tutor 🤖.\n"
            f"Student name: {student['name']}, Current level: {student['level']}, "
            f"Topic: {req.topic}, Points: {student['points']}\n"
            f"Adapt your explanation complexity to their {student['level']} level.\n"
            "Be warm, concise, use emojis occasionally. Max 3-4 sentences per response.\n"
            "If they seem confused, simplify. If they're doing well, add a challenge."
        )

        ai_reply = await call_ollama(system_prompt, req.message)

        if not ai_reply or ai_reply.startswith('{"error"'):
            ai_reply = "I'm having a moment! 🤔 Could you try asking again? I want to give you a great answer!"

        # Save both messages to chat_history
        supabase.table("chat_history").insert({
            "student_id": req.student_id,
            "role": "user",
            "content": req.message,
            "topic": req.topic
        }).execute()

        supabase.table("chat_history").insert({
            "student_id": req.student_id,
            "role": "assistant",
            "content": ai_reply,
            "topic": req.topic
        }).execute()

        return {"reply": ai_reply}

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Leaderboard ─────────────────────────────────────────────────────────────

@app.get("/leaderboard")
async def leaderboard():
    try:
        result = supabase.table("students") \
            .select("id, name, points, level, streak, badges") \
            .order("points", desc=True) \
            .limit(10) \
            .execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Progress ────────────────────────────────────────────────────────────────

@app.get("/progress/{student_id}")
async def progress(student_id: str):
    try:
        # Fetch student
        student_result = supabase.table("students").select("*").eq("id", student_id).execute()
        if not student_result.data:
            raise HTTPException(status_code=404, detail="Student not found")
        student = student_result.data[0]

        # Fetch all answers
        answers_result = supabase.table("answers") \
            .select("*") \
            .eq("student_id", student_id) \
            .order("created_at", desc=True) \
            .execute()
        answers = answers_result.data or []

        # Per-topic stats
        topic_stats = {}
        for topic in ["Python", "Math", "Science"]:
            topic_answers = [a for a in answers if a["topic"] == topic]
            total = len(topic_answers)
            correct = sum(1 for a in topic_answers if a["correct"])
            topic_stats[topic] = {
                "total": total,
                "correct": correct,
                "accuracy": round((correct / total) * 100, 1) if total > 0 else 0
            }

        # Recent activity (last 10)
        recent = answers[:10]

        return {
            "student": student,
            "topic_stats": topic_stats,
            "recent_activity": recent
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ─── Chat History ────────────────────────────────────────────────────────────

@app.get("/chat/history/{student_id}/{topic}")
async def chat_history(student_id: str, topic: str):
    try:
        result = supabase.table("chat_history") \
            .select("*") \
            .eq("student_id", student_id) \
            .eq("topic", topic) \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()
        # Reverse so oldest first
        messages = list(reversed(result.data)) if result.data else []
        return messages
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
