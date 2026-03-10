/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sora: ['Sora', 'sans-serif'],
            },
            colors: {
                dark: {
                    bg: '#0A0F1E',
                    card: '#0F172A',
                    border: '#1E293B',
                    hover: '#1a2744',
                },
                accent: {
                    blue: '#3B82F6',
                    purple: '#8B5CF6',
                },
            },
            keyframes: {
                'badge-pop': {
                    '0%': { transform: 'scale(0)', opacity: '0' },
                    '60%': { transform: 'scale(1.1)' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
                'confetti-fall': {
                    '0%': { transform: 'translateY(-100%) rotate(0deg)', opacity: '1' },
                    '100%': { transform: 'translateY(100vh) rotate(720deg)', opacity: '0' },
                },
                'fade-in': {
                    '0%': { opacity: '0', transform: 'translateY(10px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                'slide-in-right': {
                    '0%': { transform: 'translateX(100%)', opacity: '0' },
                    '100%': { transform: 'translateX(0)', opacity: '1' },
                },
                'pulse-glow': {
                    '0%, 100%': { boxShadow: '0 0 5px rgba(59,130,246,0.3)' },
                    '50%': { boxShadow: '0 0 20px rgba(59,130,246,0.6)' },
                },
            },
            animation: {
                'badge-pop': 'badge-pop 0.5s ease-out forwards',
                'confetti': 'confetti-fall 2.5s ease-in forwards',
                'fade-in': 'fade-in 0.3s ease-out forwards',
                'slide-in-right': 'slide-in-right 0.3s ease-out forwards',
                'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
            },
        },
    },
    plugins: [],
}
