export function getAuthRoute(dashboardPath) {
  if (dashboardPath === "login") return { page: "login" };
  if (dashboardPath === "forgot-password") return { page: "forgot" };
  if (dashboardPath === "reset-password") return { page: "reset", token: "" };

  const resetMatch = dashboardPath?.match(/^reset-password\/([^/]+)$/);
  if (!resetMatch) return null;

  try {
    return { page: "reset", token: decodeURIComponent(resetMatch[1]) };
  } catch {
    return { page: "reset", token: resetMatch[1] };
  }
}
