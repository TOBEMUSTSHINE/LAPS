import { Navigate } from "react-router";

/** Legacy appeal/notification links used `/dashboard/quizzes`. */
export default function DashboardQuizzesRedirect() {
  return <Navigate to="/laps-quizzes?tab=participants" replace />;
}
