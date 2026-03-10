import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const levelColors = {
    easy: 'bg-green-500/20 text-green-400',
    medium: 'bg-yellow-500/20 text-yellow-400',
    hard: 'bg-red-500/20 text-red-400',
}

const rankIcons = ['🥇', '🥈', '🥉']
const rankStyles = [
    'bg-yellow-500/10 border-yellow-500/30',
    'bg-slate-400/10 border-slate-400/30',
    'bg-orange-500/10 border-orange-500/30',
]

export default function Leaderboard({ student }) {
    const [leaders, setLeaders] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const fetchLeaderboard = async () => {
        try {
            const res = await fetch(`${API_URL}/leaderboard`)
            if (!res.ok) throw new Error('Failed to load leaderboard')
            const data = await res.json()
            setLeaders(data)
        } catch (err) {
            setError('Could not load leaderboard.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchLeaderboard()
        const interval = setInterval(fetchLeaderboard, 30000)
        return () => clearInterval(interval)
    }, [])

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-8 h-8 border-2 border-accent-blue/30 border-t-accent-blue rounded-full animate-spin" />
            </div>
        )
    }

    if (error) {
        return (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">{error}</div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-6">🏆 Global Leaderboard</h2>

            <div className="bg-dark-card border border-dark-border rounded-2xl overflow-hidden">
                {leaders.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-8">No students yet. Be the first!</p>
                ) : (
                    <div className="divide-y divide-dark-border">
                        {leaders.map((entry, i) => {
                            const isMe = entry.id === student?.id
                            const isTop3 = i < 3
                            return (
                                <div
                                    key={entry.id}
                                    className={`flex items-center gap-4 px-5 py-4 transition-all duration-200 ${isMe ? 'bg-accent-blue/5 border-l-2 border-l-accent-blue' : ''
                                        } ${isTop3 ? rankStyles[i] : ''}`}
                                >
                                    {/* Rank */}
                                    <div className="w-8 text-center shrink-0">
                                        {isTop3 ? (
                                            <span className="text-2xl">{rankIcons[i]}</span>
                                        ) : (
                                            <span className="text-sm font-bold text-slate-500">#{i + 1}</span>
                                        )}
                                    </div>

                                    {/* Avatar */}
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${isMe ? 'bg-gradient-to-br from-accent-blue to-accent-purple' : 'bg-dark-border'
                                        }`}>
                                        {entry.name?.[0]?.toUpperCase() || '?'}
                                    </div>

                                    {/* Name */}
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-medium truncate ${isMe ? 'text-accent-blue' : 'text-white'}`}>
                                            {entry.name} {isMe && '(You)'}
                                        </p>
                                    </div>

                                    {/* Level */}
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${levelColors[entry.level || 'easy']}`}>
                                        {(entry.level || 'easy').toUpperCase()}
                                    </span>

                                    {/* Streak */}
                                    {entry.streak > 0 && (
                                        <span className="text-xs text-slate-400 shrink-0">
                                            🔥 {entry.streak}
                                        </span>
                                    )}

                                    {/* Points */}
                                    <span className="text-sm font-bold text-white shrink-0 min-w-[60px] text-right">
                                        {entry.points} pts
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
