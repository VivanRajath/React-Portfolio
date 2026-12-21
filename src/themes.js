// Colours for each theme are in index.css, keyed by data-theme.
export const themes = [
  { id: 'agent-studio', name: 'Agent Studio' },
  { id: 'github-dark', name: 'GitHub Dark' },
  { id: 'tokyo-night', name: 'Tokyo Night' },
  { id: 'gruvbox', name: 'Gruvbox' },
  { id: 'dracula', name: 'Dracula' },
  { id: 'github-light', name: 'GitHub Light' },
];

const KEY = 'agent-theme';

export const currentTheme = () => {
  const id = document.documentElement.dataset.theme;
  return themes.some((t) => t.id === id) ? id : themes[0].id;
};

export function applyTheme(id) {
  document.documentElement.dataset.theme = id;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    // Storage can be blocked; the theme still changes for this visit.
  }
}
