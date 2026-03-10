import { useEffect, useState } from 'react'

export default function BadgePopup({ badge, onDismiss }) {
    const [visible, setVisible] = useState(false)

    useEffect(() => {
        // Trigger animation
        requestAnimationFrame(() => setVisible(true))

        // Auto-dismiss after 4 seconds
        const timer = setTimeout(() => {
            setVisible(false)
            setTimeout(onDismiss, 300)
        }, 4000)

        return () => clearTimeout(timer)
    }, [onDismiss])

    // Generate random confetti pieces
    const confetti = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 2,
        color: ['#3B82F6', '#8B5CF6', '#FACC15', '#4ADE80', '#F87171', '#FB923C'][Math.floor(Math.random() * 6)],
        size: 4 + Math.random() * 8,
    }))

    return (
        <div
            className={`fixed inset-0 z-50 flex items-center justify-center transition-all duration-300 ${visible ? 'bg-black/60 backdrop-blur-sm' : 'bg-transparent pointer-events-none'
                }`}
            onClick={() => {
                setVisible(false)
                setTimeout(onDismiss, 300)
            }}
        >
            {/* Confetti */}
            {visible && confetti.map(c => (
                <div
                    key={c.id}
                    className="absolute top-0 animate-confetti"
                    style={{
                        left: `${c.left}%`,
                        animationDelay: `${c.delay}s`,
                        width: `${c.size}px`,
                        height: `${c.size}px`,
                        backgroundColor: c.color,
                        borderRadius: c.size > 8 ? '50%' : '2px',
                    }}
                />
            ))}

            {/* Badge Card */}
            <div
                className={`relative bg-dark-card border border-dark-border rounded-2xl p-8 shadow-2xl text-center max-w-sm mx-4 transition-all duration-500 ${visible ? 'scale-100 opacity-100' : 'scale-50 opacity-0'
                    }`}
            >
                <div className="absolute -top-1 -right-1 -left-1 -bottom-1 bg-gradient-to-br from-accent-blue/20 to-accent-purple/20 rounded-2xl blur-lg -z-10" />

                <span className="text-7xl block mb-4">{badge?.icon}</span>

                <h3 className="text-xl font-bold text-yellow-400 mb-1">Badge Unlocked! 🎉</h3>
                <p className="text-lg font-semibold text-white mt-2">{badge?.name}</p>
                <p className="text-sm text-slate-400 mt-1">{badge?.desc}</p>

                <p className="text-xs text-slate-500 mt-6">Click to dismiss</p>
            </div>
        </div>
    )
}
