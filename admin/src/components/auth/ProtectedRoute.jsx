import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import authService from "../../services/authService";

const ProtectedRoute = ({ children }) => {
  const location = useLocation();

  // Kiểm tra đã đăng nhập chưa
  if (!authService.isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Kiểm tra có phải Admin không
  if (!authService.isAdmin()) {
    authService.logout();
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
