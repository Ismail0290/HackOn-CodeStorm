import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function Progress({ student }) {
    const [data, setData] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchProgress = async () => {
            setLoading(true)
            try {
                const res = await fetch(`${API_URL}/progress/${student.id}`)
                if (!res.ok) throw new Error('Failed to load progress')
                const d = await res.json()
                setData(d)
            } catch (err) {
                setError('Could not load progress data.')
            } finally {
                setLoading(false)
            }
        }
        fetchProgress()
    }, [student.id])

    const timeAgo = (dateStr) => {
        const diff = Date.now() - new Date(dateStr).getTime()
        const mins = Math.floor(diff / 60000)
        if (mins < 1) return 'just now'
        if (mins < 60) return `${mins}m ago`
        const hrs = Math.floor(mins / 60)
        if (hrs < 24) return `${hrs}h ago`
        return `${Math.floor(hrs / 24)}d ago`
    }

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

    const s = data?.student || student
    const topicStats = data?.topic_stats || {}
    const recent = data?.recent_activity || []

    return (
        <div className="max-w-3xl mx-auto animate-fade-in">
            <h2 className="text-2xl font-bold text-white mb-6">Progress Dashboard</h2>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                {[
                    { label: 'Total Points', value: s.points || 0, icon: '⭐' },
                    { label: 'Correct Answers', value: s.correct_total || 0, icon: '✅' },
                    { label: 'Current Streak', value: s.streak || 0, icon: '🔥' },
                    { label: 'Level', value: (s.level || 'easy').toUpperCase(), icon: '📈' },
                ].map(stat => (
                    <div key={stat.label} className="bg-dark-card border border-dark-border rounded-xl p-4">
                        <p className="text-xs text-slate-500 mb-1">{stat.label}</p>
                        <p className="text-xl font-bold text-white flex items-center gap-2">
                            <span>{stat.icon}</span> {stat.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Per-Topic Accuracy */}
            <div className="bg-dark-card border border-dark-border rounded-2xl p-6 mb-6">
                <h3 className="text-lg font-semibold text-white mb-4">Topic Accuracy</h3>
                <div className="space-y-4">
                    {['Python', 'Math', 'Science'].map(t => {
                        const ts = topicStats[t] || { total: 0, correct: 0, accuracy: 0 }
                        const colors = { Python: 'bg-blue-500', Math: 'bg-yellow-500', Science: 'bg-green-500' }
                        return (
                            <div key={t}>
                                <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-sm text-slate-300 font-medium">
                                        {t === 'Python' ? '🐍' : t === 'Math' ? '🔢' : '🔬'} {t}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                        {ts.correct} correct out of {ts.total} attempts
                                    </span>
                                </div>
                                <div className="w-full h-2.5 bg-dark-bg rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-500 ${colors[t]}`}
                                        style={{ width: `${ts.accuracy}%` }}
                                    />
                                </div>
                                <p className="text-right text-xs text-slate-500 mt-0.5">{ts.accuracy}%</p>
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-dark-card border border-dark-border rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
                {recent.length === 0 ? (
                    <p className="text-slate-500 text-sm text-center py-4">No activity yet. Start a quiz!</p>
                ) : (
                    <div className="space-y-2">
                        {recent.map((item, i) => (
                            <div key={i} className="flex items-center gap-3 bg-dark-bg border border-dark-border rounded-xl px-4 py-3">
                                <span className="text-lg">{item.correct ? '✅' : '❌'}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm text-white truncate">{item.question}</p>
                                    <p className="text-xs text-slate-500">{item.topic} • {item.difficulty}</p>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-medium text-green-400">+{item.points_earned}</p>
                                    <p className="text-xs text-slate-500">{timeAgo(item.created_at)}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
