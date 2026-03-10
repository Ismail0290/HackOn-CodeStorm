import { useState, useEffect, useCallback } from 'react'
import Login from './components/Login'
import Sidebar from './components/Sidebar'
import Quiz from './components/Quiz'
import ChatTutor from './components/ChatTutor'
import Progress from './components/Progress'
import Leaderboard from './components/Leaderboard'
import BadgePopup from './components/BadgePopup'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function App() {
    const [student, setStudent] = useState(null)
    const [activeTab, setActiveTab] = useState('quiz')
    const [topic, setTopic] = useState('Python')
    const [toasts, setToasts] = useState([])
    const [badgeQueue, setBadgeQueue] = useState([])
    const [showBadge, setShowBadge] = useState(null)

    // Load student from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('learnbot_student')
        if (saved) {
            try {
                const parsed = JSON.parse(saved)
                // Refresh from backend
                fetch(`${API_URL}/student/${parsed.id}`)
                    .then(r => r.ok ? r.json() : parsed)
                    .then(data => {
                        setStudent(data)
                        localStorage.setItem('learnbot_student', JSON.stringify(data))
                    })
                    .catch(() => setStudent(parsed))
            } catch {
                localStorage.removeItem('learnbot_student')
            }
        }
    }, [])

    // Process badge queue
    useEffect(() => {
        if (badgeQueue.length > 0 && !showBadge) {
            setShowBadge(badgeQueue[0])
            setBadgeQueue(prev => prev.slice(1))
        }
    }, [badgeQueue, showBadge])

    const handleLogin = (s) => {
        setStudent(s)
    }

    const handleLogout = () => {
        localStorage.removeItem('learnbot_student')
        setStudent(null)
        setActiveTab('quiz')
    }

    const handleStudentUpdate = useCallback((updated) => {
        setStudent(updated)
        localStorage.setItem('learnbot_student', JSON.stringify(updated))
    }, [])

    const addToast = useCallback((message) => {
        const id = Date.now()
        setToasts(prev => [...prev, { id, message }])
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id))
        }, 3000)
    }, [])

    const addBadge = useCallback((badge) => {
        setBadgeQueue(prev => [...prev, badge])
    }, [])

    // Not logged in
    if (!student) {
        return <Login onLogin={handleLogin} />
    }

    // Render active tab content
    const renderContent = () => {
        switch (activeTab) {
            case 'quiz':
                return (
                    <Quiz
                        student={student}
                        topic={topic}
                        onStudentUpdate={handleStudentUpdate}
                        onBadge={addBadge}
                        onToast={addToast}
                    />
                )
            case 'chat':
                return <ChatTutor student={student} topic={topic} />
            case 'progress':
                return <Progress student={student} />
            case 'leaderboard':
                return <Leaderboard student={student} />
            default:
                return null
        }
    }

    return (
        <div className="min-h-screen bg-dark-bg font-sora">
            {/* Sidebar */}
            <Sidebar
                student={student}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                topic={topic}
                setTopic={setTopic}
                onLogout={handleLogout}
            />

            {/* Main Content */}
            <main className="ml-[260px] p-6 min-h-screen">
                {renderContent()}
            </main>

            {/* Toast Notifications */}
            <div className="fixed top-4 right-4 z-40 space-y-2">
                {toasts.map(toast => (
                    <div
                        key={toast.id}
                        className="bg-dark-card border border-dark-border rounded-xl px-4 py-3 shadow-lg animate-slide-in-right text-sm text-white"
                    >
                        {toast.message}
                    </div>
                ))}
            </div>

            {/* Badge Popup */}
            {showBadge && (
                <BadgePopup
                    badge={showBadge}
                    onDismiss={() => setShowBadge(null)}
                />
            )}
        </div>
    )
}
