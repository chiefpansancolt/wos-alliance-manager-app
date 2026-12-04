import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  cssVariables: true,
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#1d5fb0" },
        background: { default: "#f1f6fb", paper: "#ffffff" },
        text: { primary: "#0f1b2d", secondary: "#4b5e75" },
      },
    },
    dark: {
      palette: {
        primary: { main: "#7cc4ff" },
        background: { default: "#0b1b33", paper: "#0e2240" },
      },
    },
  },
  typography: {
    fontFamily: "var(--font-plex-sans), system-ui, sans-serif",
    h1: { fontWeight: 600 },
    h2: { fontWeight: 600 },
  },
});
