const ALL_BADGES = [
    { id: 'first_answer', name: 'First Step', icon: '🎯', desc: 'Answered your first question' },
    { id: 'ten_correct', name: 'On Fire', icon: '🔥', desc: 'Got 10 correct answers' },
    { id: 'streak_5', name: 'Streak King', icon: '⚡', desc: '5 correct in a row' },
    { id: 'hundred_pts', name: 'Century Club', icon: '💯', desc: 'Earned 100 points' },
    { id: 'topic_master', name: 'Topic Master', icon: '🏆', desc: '20 correct answers total' },
    { id: 'hard_mode', name: 'Hard Mode', icon: '💎', desc: 'Answered a hard question correctly' },
    { id: 'comeback', name: 'Comeback Kid', icon: '🌟', desc: 'Got 3 correct after failing' },
]

const NAV_ITEMS = [
    { id: 'quiz', icon: '📝', label: 'Quiz' },
    { id: 'chat', icon: '💬', label: 'AI Tutor' },
    { id: 'progress', icon: '📊', label: 'Progress' },
    { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
]

const TOPIC_LIST = ['Python', 'Math', 'Science']

const levelColors = {
    easy: 'bg-green-500/20 text-green-400 border-green-500/30',
    medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    hard: 'bg-red-500/20 text-red-400 border-red-500/30',
}

export default function Sidebar({ student, activeTab, setActiveTab, topic, setTopic, onLogout }) {
    const earnedIds = (student?.badges || []).map(b => b.id)

    return (
        <aside className="w-[260px] min-h-screen bg-dark-card border-r border-dark-border flex flex-col fixed left-0 top-0 z-30">
            {/* Student Card */}
            <div className="p-5 border-b border-dark-border">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-accent-blue to-accent-purple flex items-center justify-center text-white font-bold text-lg">
                        {student?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white truncate">{student?.name || 'Student'}</p>
                        <span className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium border ${levelColors[student?.level || 'easy']}`}>
                            {(student?.level || 'easy').toUpperCase()}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-4 mt-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">⭐ <span className="text-white font-medium">{student?.points || 0}</span> pts</span>
                    <span className="flex items-center gap-1">
                        {(student?.streak || 0) > 1 ? '🔥' : '🔹'}
                        <span className="text-white font-medium">{student?.streak || 0}</span> streak
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="p-3 border-b border-dark-border">
                {NAV_ITEMS.map(item => (
                    <button
                        key={item.id}
                        id={`nav-${item.id}`}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 mb-1 ${activeTab === item.id
                                ? 'bg-accent-blue/10 text-accent-blue font-medium'
                                : 'text-slate-400 hover:bg-dark-hover hover:text-white'
                            }`}
                    >
                        <span className="text-base">{item.icon}</span>
                        {item.label}
                    </button>
                ))}
            </nav>

            {/* Topic Selector */}
            <div className="p-4 border-b border-dark-border">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">Topic</p>
                <div className="flex flex-col gap-1">
                    {TOPIC_LIST.map(t => (
                        <button
                            key={t}
                            id={`topic-${t.toLowerCase()}`}
                            onClick={() => setTopic(t)}
                            className={`px-3 py-2 rounded-lg text-sm text-left transition-all duration-200 ${topic === t
                                    ? 'bg-accent-blue/15 text-accent-blue font-medium border border-accent-blue/30'
                                    : 'text-slate-400 hover:bg-dark-hover hover:text-white border border-transparent'
                                }`}
                        >
                            {t === 'Python' ? '🐍' : t === 'Math' ? '🔢' : '🔬'} {t}
                        </button>
                    ))}
                </div>
            </div>

            {/* Badges */}
            <div className="p-4 flex-1 overflow-y-auto">
                <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">My Badges</p>
                <div className="grid grid-cols-4 gap-2">
                    {ALL_BADGES.map(badge => {
                        const earned = earnedIds.includes(badge.id)
                        return (
                            <div
                                key={badge.id}
                                title={earned ? `${badge.name}: ${badge.desc}` : 'Locked'}
                                className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all duration-200 cursor-default ${earned
                                        ? 'bg-dark-bg border border-dark-border hover:scale-110'
                                        : 'bg-dark-bg/50 border border-dark-border/50 opacity-40 grayscale'
                                    }`}
                            >
                                {earned ? badge.icon : '🔒'}
                            </div>
                        )
                    })}
                </div>
            </div>

            {/* Logout */}
            <div className="p-4 border-t border-dark-border">
                <button
                    id="logout-btn"
                    onClick={onLogout}
                    className="w-full px-3 py-2 rounded-lg text-sm text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
                >
                    ← Sign Out
                </button>
            </div>
        </aside>
    )
}
