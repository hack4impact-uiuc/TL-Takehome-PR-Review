import { Navigate } from "react-router-dom";
import Layout from "../../layout";
import CourseOverview from "../pages/course-overview/CourseOverview";
import FacultyOverview from "../pages/faculty-overview/FacultyOverview";

const adminRoutes = [
  {
    path: "/courses",
    element: <CourseOverview />,
  },
  {
    path: "/faculty",
    element: <FacultyOverview />,
  },
  {
    path: "*",
    element: <Navigate to="/courses" replace={true} />,
  },
  {
    path: "",
    element: <Navigate to="/courses" replace={true} />,
  },
];

export const routes = [
  {
    path: "/",
    element: <Layout />,
    children: [...adminRoutes],
  },
];
