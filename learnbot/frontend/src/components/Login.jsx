import { useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Login({ onLogin }) {
    const [name, setName] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleLogin = async () => {
        if (!name.trim()) return
        setLoading(true)
        setError('')
        try {
            const res = await fetch(`${API_URL}/student/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: name.trim() })
            })
            if (!res.ok) throw new Error('Registration failed')
            const student = await res.json()
            localStorage.setItem('learnbot_student', JSON.stringify(student))
            onLogin(student)
        } catch (err) {
            setError('Could not connect to server. Please make sure the backend is running.')
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') handleLogin()
    }

    return (
        <div className="min-h-screen bg-dark-bg flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                <div className="bg-dark-card border border-dark-border rounded-2xl p-8 shadow-2xl animate-fade-in relative overflow-hidden">
                    {/* Glow effect */}
                    <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent-blue/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-accent-purple/10 rounded-full blur-3xl" />

                    <div className="relative z-10">
                        {/* Logo */}
                        <div className="text-center mb-6">
                            <span className="text-7xl block mb-4">🤖</span>
                            <h1 className="text-4xl font-bold bg-gradient-to-r from-accent-blue to-accent-purple bg-clip-text text-transparent">
                                LearnBot AI
                            </h1>
                            <p className="text-slate-400 mt-2 text-sm">
                                Your personalized AI tutor that adapts to your pace
                            </p>
                        </div>

                        {/* Input */}
                        <div className="mt-8">
                            <input
                                id="login-name-input"
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Enter your name to begin..."
                                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/50 transition-all duration-200"
                                disabled={loading}
                            />
                        </div>

                        {/* Error */}
                        {error && (
                            <p className="text-red-400 text-sm mt-3 text-center">{error}</p>
                        )}

                        {/* Button */}
                        <button
                            id="login-submit-btn"
                            onClick={handleLogin}
                            disabled={loading || !name.trim()}
                            className="w-full mt-4 py-3 bg-gradient-to-r from-accent-blue to-accent-purple text-white font-semibold rounded-xl hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <>Start Learning 🚀</>
                            )}
                        </button>

                        {/* Feature pills */}
                        <div className="flex flex-wrap justify-center gap-2 mt-6">
                            {['🧠 Adaptive AI', '🏆 Gamified', '📊 Progress Tracking'].map((pill) => (
                                <span
                                    key={pill}
                                    className="px-3 py-1.5 bg-dark-bg border border-dark-border rounded-full text-xs text-slate-400"
                                >
                                    {pill}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
