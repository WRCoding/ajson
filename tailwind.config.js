/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        json: {
          string: '#059669',
          number: '#D97706',
          boolean: '#7C3AED',
          null: '#7C3AED',
          key: '#1F2937',
          bracket: '#6B7280',
        },
        dark: {
          bg: '#0F172A',
          editor: '#1E293B',
          border: '#334155',
          text: '#E2E8F0',
          json: {
            string: '#34D399',
            number: '#FBBF24',
            boolean: '#A78BFA',
            null: '#A78BFA',
            key: '#93C5FD',
            bracket: '#94A3B8',
          }
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Monaco', 'Consolas', 'monospace'],
      }
    },
  },
  plugins: [],
}
