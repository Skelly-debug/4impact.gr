"use client";

import { createContext, useContext } from "react";

// Shared light/dark state for the admin area (the shell owns the value).
export const AdminThemeContext = createContext({ dark: false, toggle: () => {} });

export const useAdminTheme = () => useContext(AdminThemeContext);

// Chart palette: primary first, then kwd-dashboard style violet and friends.
export const CHART_COLORS = ["#1A9EDB", "#8B5CF6", "#F59E0B", "#10B981", "#EF4444", "#64748B"];
