import {
  AppBar,
  Avatar,
  Box,
  IconButton,
  Toolbar,
  Typography,
} from "@mui/material";

import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";

const menuItems = [
  "Dashboard",
  "Projects",
  "Timesheet",
  "Attendance",
  "Employees",
  "Leave",
  "Payroll",
  "Reports",
  "Masters",
  "Recruitment",
];

const Navbar = () => {
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        bgcolor: "#ffffff",
        color: "#111827",
        borderRadius: 1.5,
        overflow: "hidden",
      }}
    >
      <Toolbar
        sx={{
          minHeight: 72,
          px: { xs: 2, md: 3 },
          justifyContent: "space-between",
          borderBottom: "1px solid #eceff3",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 32,
              height: 32,
              bgcolor: "#1f4c9a",
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              fontWeight: 800,
              fontSize: 14,
            }}
          >
            B
          </Box>

          <Typography
            sx={{
              color: "#23458f",
              fontWeight: 800,
              fontSize: 20,
            }}
          >
            Beework
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton size="small">
            <NotificationsNoneOutlinedIcon
              sx={{ color: "#174190", fontSize: 20 }}
            />
          </IconButton>

          <Box
            sx={{
              border: "1px solid #eceff3",
              borderRadius: 2,
              px: 1.5,
              py: 0.7,
              display: "flex",
              alignItems: "center",
              gap: 1,
            }}
          >
            <Typography
              sx={{
                color: "#2e7fd5",
                fontWeight: 700,
                fontSize: 14,
              }}
            >
              A
            </Typography>

            <Typography sx={{ fontSize: 14 }}>E</Typography>
          </Box>

          <Avatar
            sx={{
              width: 38,
              height: 38,
              bgcolor: "#673147",
              fontSize: 14,
            }}
          >
            F
          </Avatar>
        </Box>
      </Toolbar>

      <Box
        sx={{
          height: 48,
          px: 3,
          display: { xs: "none", md: "flex" },
          alignItems: "center",
          justifyContent: "center",
          gap: 3.5,
          borderBottom: "1px solid #eceff3",
        }}
      >
        {menuItems.map((item) => {
          const active = item === "Attendance";

          return (
            <Box
              key={item}
              sx={{
                height: "100%",
                display: "flex",
                alignItems: "center",
                gap: 0.4,
                borderBottom: active
                  ? "3px solid #244d97"
                  : "3px solid transparent",
                color: active ? "#1f3f82" : "#222",
                fontSize: 12.5,
                fontWeight: active ? 600 : 400,
                cursor: "pointer",
              }}
            >
              {item}

              {["Projects", "Attendance", "Employees", "Payroll", "Masters", "Recruitment"].includes(
                item,
              ) && <KeyboardArrowDownIcon sx={{ fontSize: 15 }} />}
            </Box>
          );
        })}
      </Box>
    </AppBar>
  );
};

export default Navbar;