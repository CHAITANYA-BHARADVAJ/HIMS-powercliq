/** Shared HIMS Tailwind preset. Import this preset from each module's Tailwind config. */
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--hims-font-ui)'],
        mono: ['var(--hims-font-data)'],
      },
      colors: {
        hims: {
          primary: {
            50: 'var(--hims-primary-50)', 100: 'var(--hims-primary-100)', 200: 'var(--hims-primary-200)',
            500: 'var(--hims-primary-500)', 600: 'var(--hims-primary-600)', 700: 'var(--hims-primary-700)',
            800: 'var(--hims-primary-800)', 900: 'var(--hims-primary-900)',
          },
          canvas: 'var(--hims-canvas)', surface: 'var(--hims-surface)',
          text: 'var(--hims-text)', muted: 'var(--hims-text-secondary)', border: 'var(--hims-border)',
          success: 'var(--hims-success-solid)', warning: 'var(--hims-warning-solid)',
          info: 'var(--hims-info-solid)', danger: 'var(--hims-danger-solid)',
        },
      },
      borderRadius: {
        hims: 'var(--hims-radius-control)',
        'hims-panel': 'var(--hims-radius-panel)',
      },
      minHeight: { touch: 'var(--hims-touch-target)' },
      boxShadow: { 'hims-panel': 'var(--hims-shadow-panel)' },
    },
  },
};
