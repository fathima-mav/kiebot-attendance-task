import { Routes, Route, Navigate } from "react-router-dom";

import OvertimePage from "../pages/OvertimePage";
import MyApprovalsPage from "../pages/MyApprovalsPage";

const AppRoutes = () => {
  return (
    <Routes>
      <Route
        path="/"
        element={<Navigate to="/overtime" replace />}
      />

      <Route
        path="/overtime"
        element={<OvertimePage />}
      />

      <Route
        path="/my-approvals"
        element={<MyApprovalsPage />}
      />
    </Routes>
  );
};

export default AppRoutes;