import { useNavigate } from "react-router-dom";

import {
  Box,
  Button,
  Container,
  Typography,
} from "@mui/material";

import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";

import Navbar from "../components/layout/Navbar";

const MyApprovalsPage = () => {
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <Navbar />

      <Container
        maxWidth={false}
        sx={{
          py: 4,
          px: { xs: 2, sm: 3, lg: 5 },
        }}
      >
        <Button
          startIcon={<ArrowBackRoundedIcon />}
          onClick={() => navigate("/overtime")}
          sx={{ mb: 2 }}
        >
          Back to Overtime Requests
        </Button>

        <Typography variant="h4">
          My Approvals
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ mt: 1 }}
        >
          Approval records will be displayed here.
        </Typography>
      </Container>
    </Box>
  );
};

export default MyApprovalsPage;