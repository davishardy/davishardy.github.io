(() => {
  const root = document.documentElement;
  const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
  let preference;

  try {
    const stored = localStorage.getItem('theme');
    if (stored === 'light' || stored === 'dark') preference = stored;
  } catch {
    // The toggle still works when browser storage is unavailable.
  }

  const isDark = () => (preference ? preference === 'dark' : systemTheme.matches);
  if (preference) root.dataset.theme = preference;

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.theme-toggle');
    if (!toggle) return;

    const updateToggle = () => {
      toggle.textContent = isDark() ? 'Light mode' : 'Dark mode';
    };

    toggle.hidden = false;
    updateToggle();
    toggle.addEventListener('click', () => {
      preference = isDark() ? 'light' : 'dark';
      root.dataset.theme = preference;
      try {
        localStorage.setItem('theme', preference);
      } catch {
        // Keep the chosen theme for this page even without persistence.
      }
      updateToggle();
    });
    systemTheme.addEventListener('change', updateToggle);
  });
})();
