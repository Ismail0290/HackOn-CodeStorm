import { useState, useEffect, useRef } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

export default function ChatTutor({ student, topic }) {
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [sending, setSending] = useState(false)
    const [loaded, setLoaded] = useState(false)
    const bottomRef = useRef(null)

    // Load chat history on mount / topic change
    useEffect(() => {
        const loadHistory = async () => {
            try {
                const res = await fetch(`${API_URL}/chat/history/${student.id}/${topic}`)
                if (res.ok) {
                    const data = await res.json()
                    setMessages(data.map(m => ({ role: m.role, content: m.content })))
                }
            } catch (err) {
                // Silently fail — start fresh
            } finally {
                setLoaded(true)
            }
        }
        setMessages([])
        setLoaded(false)
        loadHistory()
    }, [student.id, topic])

    // Add welcome message if no history
    useEffect(() => {
        if (loaded && messages.length === 0) {
            setMessages([{
                role: 'assistant',
                content: `Hi ${student.name}! 👋 I'm LearnBot, your AI tutor. Ask me anything about ${topic}!`
            }])
        }
    }, [loaded])

    // Scroll to bottom
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const sendMessage = async () => {
        if (!input.trim() || sending) return
        const userMsg = input.trim()
        setInput('')
        setMessages(prev => [...prev, { role: 'user', content: userMsg }])
        setSending(true)

        try {
            const res = await fetch(`${API_URL}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    student_id: student.id,
                    message: userMsg,
                    topic
                })
            })
            if (!res.ok) throw new Error('Chat failed')
            const data = await res.json()
            setMessages(prev => [...prev, { role: 'assistant', content: data.reply }])
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: "Sorry, I'm having trouble connecting. Please try again! 🤔"
            }])
        } finally {
            setSending(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault()
            sendMessage()
        }
    }

    return (
        <div className="max-w-3xl mx-auto animate-fade-in flex flex-col h-[calc(100vh-3rem)]">
            {/* Header */}
            <div className="mb-4">
                <h2 className="text-2xl font-bold text-white">AI Tutor</h2>
                <p className="text-sm text-slate-400 mt-1">Chat with LearnBot about {topic}</p>
            </div>

            {/* Chat Area */}
            <div className="flex-1 bg-dark-card border border-dark-border rounded-2xl flex flex-col overflow-hidden">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {messages.map((msg, i) => (
                        <div
                            key={i}
                            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                            <div
                                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${msg.role === 'user'
                                        ? 'bg-gradient-to-r from-accent-blue to-accent-purple text-white rounded-br-md'
                                        : 'bg-dark-bg border border-dark-border text-slate-300 rounded-bl-md'
                                    }`}
                            >
                                {msg.role === 'assistant' && <span className="mr-1">🤖</span>}
                                {msg.content}
                            </div>
                        </div>
                    ))}

                    {/* Typing indicator */}
                    {sending && (
                        <div className="flex justify-start">
                            <div className="bg-dark-bg border border-dark-border px-4 py-3 rounded-2xl rounded-bl-md">
                                <div className="flex gap-1">
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                    <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={bottomRef} />
                </div>

                {/* Input Bar */}
                <div className="p-4 border-t border-dark-border">
                    <div className="flex gap-2">
                        <input
                            id="chat-input"
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`Ask anything about ${topic}...`}
                            className="flex-1 px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/50 transition-all duration-200"
                            disabled={sending}
                        />
                        <button
                            id="chat-send-btn"
                            onClick={sendMessage}
                            disabled={!input.trim() || sending}
                            className="px-5 py-3 bg-gradient-to-r from-accent-blue to-accent-purple text-white rounded-xl hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
                        >
                            Send
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
