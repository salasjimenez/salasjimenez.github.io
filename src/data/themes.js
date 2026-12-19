// Temas para el comando `theme` y el panel de apariencia.
// Los colores de cada tema están en src/layouts/Base.astro (variables CSS).
// c = [fondo, texto, verde, azul, rosa, amarillo] solo para la vista previa del panel.
export const THEMES = [
  {
    id: "default",
    label: ["Clásico oscuro", "Classic dark"],
    tone: "dark",
    c: ["#1b1c23", "#d8dae5", "#5af78e", "#57c7ff", "#ff6ac1", "#f3f99d"],
  },
  {
    id: "amber",
    label: ["Ámbar retro", "Retro amber"],
    tone: "dark",
    c: ["#1a1408", "#ffcf70", "#ffb000", "#ffd166", "#ff9f1c", "#ffe29a"],
  },
  {
    id: "matrix",
    label: ["Matrix", "Matrix"],
    tone: "dark",
    c: ["#060d07", "#b8f5c4", "#39ff6a", "#7dffa8", "#c6ffd2", "#e5ffa8"],
  },
  {
    id: "light",
    label: ["Claro", "Light"],
    tone: "light",
    c: ["#f7f7f9", "#24262e", "#167a34", "#0b64a8", "#a81f72", "#7a5c00"],
  },
  {
    id: "dracula",
    label: ["Drácula", "Dracula"],
    tone: "dark",
    c: ["#282a36", "#f8f8f2", "#50fa7b", "#8be9fd", "#ff79c6", "#f1fa8c"],
  },
  {
    id: "nord",
    label: ["Nord", "Nord"],
    tone: "dark",
    c: ["#2e3440", "#d8dee9", "#a3be8c", "#88c0d0", "#b48ead", "#ebcb8b"],
  },
  {
    id: "solarized-dark",
    label: ["Solarizado oscuro", "Solarized dark"],
    tone: "dark",
    c: ["#002b36", "#93a1a1", "#859900", "#268bd2", "#d33682", "#b58900"],
  },
  {
    id: "solarized-light",
    label: ["Solarizado claro", "Solarized light"],
    tone: "light",
    c: ["#fdf6e3", "#586e75", "#6b7f00", "#1f78b8", "#c02a73", "#9a7000"],
  },
  {
    id: "gruvbox",
    label: ["Gruvbox", "Gruvbox"],
    tone: "dark",
    c: ["#282828", "#ebdbb2", "#b8bb26", "#83a598", "#d3869b", "#fabd2f"],
  },
  {
    id: "monokai",
    label: ["Monokai", "Monokai"],
    tone: "dark",
    c: ["#272822", "#f8f8f2", "#a6e22e", "#66d9ef", "#f92672", "#e6db74"],
  },
  {
    id: "tokyo-night",
    label: ["Tokio de noche", "Tokyo night"],
    tone: "dark",
    c: ["#1a1b26", "#c0caf5", "#9ece6a", "#7aa2f7", "#bb9af7", "#e0af68"],
  },
  {
    id: "catppuccin",
    label: ["Catppuccin", "Catppuccin"],
    tone: "dark",
    c: ["#1e1e2e", "#cdd6f4", "#a6e3a1", "#89b4fa", "#f5c2e7", "#f9e2af"],
  },
  {
    id: "synthwave",
    label: ["Synthwave", "Synthwave"],
    tone: "dark",
    c: ["#241b2f", "#f4eefc", "#72f1b8", "#36f9f6", "#ff7edb", "#fede5d"],
  },
  {
    id: "ocean",
    label: ["Océano", "Ocean"],
    tone: "dark",
    c: ["#0b1d2a", "#cfe8f5", "#5fd7a7", "#4cc9f0", "#7aa2ff", "#ffd166"],
  },
  {
    id: "sunset",
    label: ["Atardecer", "Sunset"],
    tone: "dark",
    c: ["#2a1426", "#ffe3d0", "#ffb86b", "#ff8fa3", "#ff5d8f", "#ffd36e"],
  },
  {
    id: "cyberpunk",
    label: ["Cyberpunk", "Cyberpunk"],
    tone: "dark",
    c: ["#0d0221", "#f1f1f1", "#0aff9d", "#00e5ff", "#ff2a6d", "#f9f002"],
  },
  {
    id: "rose-pine",
    label: ["Rosé Pine", "Rosé Pine"],
    tone: "dark",
    c: ["#191724", "#e0def4", "#9ccfd8", "#c4a7e7", "#ebbcba", "#f6c177"],
  },
  {
    id: "github-dark",
    label: ["GitHub oscuro", "GitHub dark"],
    tone: "dark",
    c: ["#0d1117", "#c9d1d9", "#56d364", "#58a6ff", "#db61a2", "#e3b341"],
  },
  {
    id: "mint",
    label: ["Menta", "Mint"],
    tone: "light",
    c: ["#f2fbf7", "#1f3a33", "#0f8a5f", "#1a73b8", "#b0307a", "#8a6a00"],
  },
];
