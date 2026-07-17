import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#1E3A8A", // Blue
    },
    secondary: {
      main: "#64748B",
    },
    success: {
      main: "#16A34A",
    },
    warning: {
      main: "#EAB308",
    },
    error: {
      main: "#DC2626",
    },
    background: {
      default: "#F5F7FB",
      paper: "#FFFFFF",
    },
  },

  typography: {
    fontFamily: `"Inter","Roboto","Helvetica","Arial",sans-serif`,
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },

  shape: {
    borderRadius: 10,
  },
});

export default theme;