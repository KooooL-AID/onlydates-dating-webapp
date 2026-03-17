import { auth, provider } from "../services/firebase";
import { signInWithPopup, signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Email/Password Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/home"); // Redirect after successful login
    } catch (error) {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await signInWithPopup(auth, provider);
      console.log("User Info:", result.user);
      navigate("/home");
    } catch (error) {
      setError("Failed to sign in with Google. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-vh-100 d-flex justify-content-center align-items-center p-3"
      style={{
        background:
          "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 50%, #fecfef 100%)",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6 col-xl-5">
            <div
              className="card border-0 shadow-lg rounded-4 overflow-hidden"
              style={{
                backgroundColor: "rgba(255, 255, 255, 0.95)",
                backdropFilter: "blur(10px)",
              }}
            >
              {/* Header with Brand */}
              <div
                className="text-center p-4"
                style={{
                  background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                }}
              >
                <div className="mb-2">
                  <div
                    className="d-inline-flex align-items-center justify-content-center bg-white rounded-circle"
                    style={{ width: "65px", height: "65px" }}
                    onClick={() => navigate("/")}
                  >
                    <i
                      className="ri-heart-3-fill"
                      style={{
                        fontSize: "2.2rem",
                        color: "#ff758c",
                        cursor: "pointer",
                      }}
                    ></i>
                  </div>
                </div>
                <h2
                  className="fw-bold text-white mb-0"
                  style={{ cursor: "pointer" }}
                  onClick={() => navigate("/")}
                >
                  OnlyDates
                </h2>
              </div>

              <div className="card-body p-4">
                <h4 className="text-center mb-4" style={{ color: "#ff758c" }}>
                  Welcome Back
                </h4>

                {/* Error Message */}
                {error && (
                  <div
                    className="alert alert-danger rounded-4 py-2 text-center mb-3"
                    role="alert"
                  >
                    <i className="ri-error-warning-fill me-2"></i> {error}
                  </div>
                )}

                {/* Email Login Form */}
                <form onSubmit={handleEmailLogin}>
                  <div className="form-floating mb-3">
                    <input
                      type="email"
                      className="form-control"
                      id="emailInput"
                      placeholder="Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                    <label htmlFor="emailInput">
                      <i className="ri-mail-line me-2"></i>Email
                    </label>
                  </div>

                  <div className="form-floating mb-3">
                    <input
                      type="password"
                      className="form-control"
                      id="passwordInput"
                      placeholder="Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <label htmlFor="passwordInput">
                      <i className="ri-lock-line me-2"></i>Password
                    </label>
                  </div>

                  <div className="d-flex justify-content-between align-items-center mb-4">
                    <div className="form-check">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="rememberCheck"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <label
                        className="form-check-label small"
                        htmlFor="rememberCheck"
                      >
                        Remember me
                      </label>
                    </div>
                    <a
                      href="/forgot-password"
                      className="small fw-semibold"
                      style={{ color: "#ff758c", textDecoration: "none" }}
                    >
                      Forgot Password?
                    </a>
                  </div>

                  <button
                    type="submit"
                    className="btn btn-lg w-100 py-3 mb-3"
                    style={{
                      background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                      color: "white",
                      border: "none",
                      borderRadius: "12px",
                      boxShadow: "0 4px 15px rgba(255, 117, 140, 0.3)",
                    }}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Logging in...
                      </>
                    ) : (
                      <>
                        Log In <i className="ri-login-circle-line ms-1"></i>
                      </>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="position-relative my-4">
                  <hr />
                  <span
                    className="position-absolute top-50 start-50 translate-middle px-3"
                    style={{ background: "rgba(255, 255, 255, 0.95)" }}
                  >
                    or
                  </span>
                </div>

                {/* Social Login Buttons */}
                <button
                  className="btn btn-outline-secondary w-100 py-3 d-flex align-items-center justify-content-center gap-2"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  style={{ borderRadius: "12px" }}
                >
                  <i
                    className="ri-google-fill"
                    style={{ fontSize: "1.2rem" }}
                  ></i>
                  <span>
                    {loading ? "Connecting..." : "Sign in with Google"}
                  </span>
                </button>

                {/* Registration Link */}
                <div className="text-center mt-4">
                  <p className="mb-0">
                    Don't have an account?{" "}
                    <a
                      href="/register"
                      className="fw-semibold"
                      style={{ color: "#ff758c", textDecoration: "none" }}
                    >
                      Sign Up
                    </a>
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center mt-4">
              <p className="small text-white mb-0">
                © 2025 OnlyDates. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
