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
        command: {
          bg: 'var(--color-bg)',
          surface: 'var(--color-surface)',
          surface2: 'var(--color-surface2)',
          surface3: 'var(--color-surface3)',
          border: 'var(--color-border)',
          borderBright: 'var(--color-border-bright)',
          text: 'var(--color-text)',
          muted: 'var(--color-muted)',
          subtle: 'var(--color-subtle)',
          accent: '#00A3FF',
          accentGlow: 'rgba(0, 163, 255, 0.15)',
          critical: '#FF3B30',
          criticalBg: 'rgba(255, 59, 48, 0.12)',
          high: '#FF9500',
          highBg: 'rgba(255, 149, 0, 0.12)',
          low: '#FFCC00',
          lowBg: 'rgba(255, 204, 0, 0.12)',
          success: '#34C759',
          successBg: 'rgba(52, 199, 89, 0.12)'
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
