import { Navigate } from "react-router-dom";
import { useSelector } from "react-redux";

const PublicRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth);

  return token ? <Navigate to="/" replace /> : children;
};

export default PublicRoute;