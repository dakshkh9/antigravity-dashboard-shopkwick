/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                background: {
                    DEFAULT: "var(--background)",
                    card: "var(--card-bg)",
                    sidebar: "var(--sidebar-bg)",
                },
                primary: {
                    1: "var(--accent-purple-1)",
                    2: "var(--accent-purple-2)",
                    3: "var(--accent-purple-3)",
                },
                accent: {
                    orange: "var(--accent-orange)",
                    pink: "var(--accent-pink)",
                    teal: "var(--accent-teal)",
                    yellow: "var(--accent-yellow)",
                }
            },
        },
    },
    plugins: [],
}
