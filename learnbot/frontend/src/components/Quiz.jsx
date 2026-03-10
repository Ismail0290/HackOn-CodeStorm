import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const diffBadge = {
    easy: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    hard: 'bg-red-500/20 text-red-400',
}

export default function Quiz({ student, topic, onStudentUpdate, onBadge, onToast }) {
    const [question, setQuestion] = useState(null)
    const [answer, setAnswer] = useState('')
    const [loading, setLoading] = useState(false)
    const [grading, setGrading] = useState(false)
    const [result, setResult] = useState(null)
    const [error, setError] = useState('')

    const fetchQuestion = async () => {
        setLoading(true)
        setResult(null)
        setAnswer('')
        setError('')
        try {
            const difficulty = student?.level || 'easy'
            const res = await fetch(`${API_URL}/question/${topic}/${difficulty}`)
            if (!res.ok) throw new Error('Failed to fetch question')
            const data = await res.json()
            setQuestion(data)
        } catch (err) {
            setError('Could not load question. Is the backend running?')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchQuestion()
    }, [topic, student?.level])

    const submitAnswer = async () => {
        if (!answer.trim() || !question) return
        setGrading(true)
        setError('')
        try {
            const res = await fetch(`${API_URL}/answer/submit`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student_id: student.id,
                    topic: question.topic,
                    question: question.question,
                    student_answer: answer.trim(),
                    difficulty: question.difficulty
                })
            })
            if (!res.ok) throw new Error('Grading failed')
            const data = await res.json()
            setResult(data)

            // Update student in parent
            if (data.student) {
                onStudentUpdate(data.student)
            }

            // Show badges
            if (data.new_badges && data.new_badges.length > 0) {
                data.new_badges.forEach(badge => onBadge(badge))
            }

            // Show level change toast
            if (data.level_changed) {
                const dir = ['easy', 'medium', 'hard'].indexOf(data.new_level) > ['easy', 'medium', 'hard'].indexOf(question.difficulty) ? '🎯 Level up' : '📉 Adjusted'
                onToast(`${dir} to ${data.new_level.toUpperCase()}!`)
            }
        } catch (err) {
            setError('Could not grade answer. Please try again.')
        } finally {
            setGrading(false)
        }
    }

    // Streak fire emojis
    const streakFires = student?.streak > 0 ? '🔥'.repeat(Math.min(student.streak, 10)) : ''

    return (
        <div className="max-w-3xl mx-auto animate-fade-in">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-2xl font-bold text-white">Quiz Mode</h2>
                    <p className="text-sm text-slate-400 mt-1">{topic} • Answer questions and earn points</p>
                </div>
                {student?.streak > 0 && (
                    <div className="text-lg animate-pulse">{streakFires}</div>
                )}
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 mb-4 text-red-400 text-sm">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="bg-dark-card border border-dark-border rounded-2xl p-12 flex items-center justify-center">
                    <div className="w-8 h-8 border-2 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
                </div>
            ) : question && !result ? (
                /* Question Card */
                <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-lg">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-sm font-medium text-slate-400">{question.topic}</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${diffBadge[question.difficulty]}`}>
                            {question.difficulty.toUpperCase()}
                        </span>
                    </div>

                    {/* Question */}
                    <div className="bg-dark-bg border border-dark-border rounded-xl p-5 mb-6">
                        <p className="text-lg text-white font-medium leading-relaxed">{question.question}</p>
                    </div>

                    {/* Answer */}
                    <textarea
                        id="quiz-answer-input"
                        value={answer}
                        onChange={(e) => setAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        rows={4}
                        className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-slate-500 resize-none focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/50 transition-all duration-200"
                    />

                    <button
                        id="quiz-submit-btn"
                        onClick={submitAnswer}
                        disabled={!answer.trim() || grading}
                        className="mt-4 w-full py-3 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        {grading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                🤔 Grading your answer...
                            </>
                        ) : (
                            <>Submit Answer ✓</>
                        )}
                    </button>
                </div>
            ) : result ? (
                /* Result Card */
                <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-lg animate-fade-in">
                    {/* Correct/Wrong */}
                    <div className="text-center mb-6">
                        <span className="text-6xl block mb-2">
                            {result.grade?.correct ? '✅' : '❌'}
                        </span>
                        <h3 className={`text-2xl font-bold ${result.grade?.correct ? 'text-green-400' : 'text-red-400'}`}>
                            {result.grade?.correct ? 'Correct!' : 'Not quite...'}
                        </h3>
                        <p className="text-green-400 font-semibold mt-2 text-lg">
                            +{result.points_earned} pts
                        </p>
                    </div>

                    {/* Feedback */}
                    <div className="space-y-3">
                        <div className="bg-dark-bg border border-dark-border rounded-xl p-4">
                            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Feedback</p>
                            <p className="text-slate-300 text-sm">{result.grade?.feedback}</p>
                        </div>
                        <div className="bg-dark-bg border border-dark-border rounded-xl p-4">
                            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Explanation</p>
                            <p className="text-slate-300 text-sm">{result.grade?.explanation}</p>
                        </div>
                        <div className="bg-dark-bg border border-dark-border rounded-xl p-4">
                            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Hint for Next</p>
                            <p className="text-accent-blue text-sm">{result.grade?.hint_for_next}</p>
                        </div>
                    </div>

                    {/* Level change banner */}
                    {result.level_changed && (
                        <div className="mt-4 bg-accent-blue/10 border border-accent-blue/30 rounded-xl p-4 text-center animate-fade-in">
                            <p className="text-accent-blue font-semibold">
                                {['easy', 'medium', 'hard'].indexOf(result.new_level) > ['easy', 'medium', 'hard'].indexOf(question.difficulty)
                                    ? `🎯 Level up to ${result.new_level.toUpperCase()}!`
                                    : `📉 Adjusted to ${result.new_level.toUpperCase()}`
                                }
                            </p>
                        </div>
                    )}

                    <button
                        id="quiz-next-btn"
                        onClick={fetchQuestion}
                        className="mt-6 w-full py-3 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-200"
                    >
                        Next Question →
                    </button>
                </div>
            ) : null}
        </div>
    )
}
