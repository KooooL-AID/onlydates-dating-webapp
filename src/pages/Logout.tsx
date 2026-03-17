import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../services/firebaseConfig";

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const handleLogout = async () => {
      try {
        await signOut(auth);
        navigate("/"); // Redirect to login page after logout
      } catch (error) {
        console.error("Logout error:", error);
      }
    };

    handleLogout();
  }, [navigate]);

  return (
    <div className="container text-center mt-5">
      <h2>Logging out...</h2>
      <p>You will be redirected shortly.</p>
    </div>
  );
};

export default Logout;
