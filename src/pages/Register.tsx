import { useState } from "react";
import { auth, db } from "../services/firebaseConfig";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../styles/animations.css"; // 🔥 optional, add animation CSS here

const Register = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [interests, setInterests] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const validateStep = () => {
    switch (step) {
      case 1:
        return !!name.trim();
      case 2:
        return !!age.trim() && !isNaN(Number(age));
      case 3:
        return !!email.trim() && !!password.trim();
      case 4:
        return !!gender && !!location && !!interests.trim();
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prev) => prev + 1);
      setError(null);
    } else {
      setError("Please fill in all fields correctly.");
    }
  };

  const handleBack = () => {
    setStep((prev) => prev - 1);
    setError(null);
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(db, "users", user.uid), {
        name,
        email,
        age,
        gender,
        location,
        interests: interests.split(",").map((i) => i.trim()),
        bio: "",
        profileImage: "",
      });

      navigate("/home");
    } catch (err) {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100 px-3"
      style={{
        background:
          "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 50%, #fecfef 100%)",
      }}
    >
      <div
        className="card border-0 p-4 shadow-lg rounded-4 w-100 animate__animated animate__fadeIn"
        style={{
          maxWidth: "450px",
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(10px)",
        }}
      >
        {/* Logo & Heading */}
        <div className="text-center mb-4">
          <i
            className="ri-heart-fill"
            style={{ fontSize: "2rem", color: "#ff758c" }}
          ></i>
          <h2 className="fw-bold mt-2" style={{ color: "#ff758c" }}>
            Let’s Get You Started 💖
          </h2>
          <p className="text-muted small">Step {step} of 4</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger rounded-4 py-2 text-center">
            <i className="ri-error-warning-fill me-2"></i> {error}
          </div>
        )}

        {/* Step Content */}
        <form onSubmit={handleRegister}>
          {step === 1 && (
            <div className="mb-3">
              <label className="form-label">What's your name?</label>
              <input
                type="text"
                className="form-control rounded-4"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Emma"
                required
              />
            </div>
          )}

          {step === 2 && (
            <div className="mb-3">
              <label className="form-label">How old are you?</label>
              <input
                type="number"
                className="form-control rounded-4"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 21"
                required
              />
            </div>
          )}

          {step === 3 && (
            <>
              <div className="mb-3">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="form-control rounded-4"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. emma@mail.com"
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className="form-control rounded-4"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <div className="mb-3">
                <label className="form-label">Gender</label>
                <select
                  className="form-select rounded-4"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  required
                >
                  <option value="">Select your gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-binary">Non-binary</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label">Where are you from?</label>
                <input
                  type="text"
                  className="form-control rounded-4"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label">
                  Your interests (comma separated)
                </label>
                <input
                  type="text"
                  className="form-control rounded-4"
                  placeholder="e.g. Music, Hiking, Gaming"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  required
                />
              </div>
            </>
          )}

          {/* Navigation Buttons */}
          <div className="d-flex justify-content-between mt-4">
            {step > 1 && (
              <button
                type="button"
                className="btn btn-outline-secondary rounded-4"
                onClick={handleBack}
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                className="btn rounded-4 ms-auto"
                onClick={handleNext}
                style={{
                  background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  color: "white",
                  border: "none",
                }}
              >
                Next
              </button>
            ) : (
              <button
                type="submit"
                className="btn rounded-4 ms-auto"
                disabled={loading}
                style={{
                  background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  color: "white",
                  border: "none",
                }}
              >
                {loading ? "Creating..." : "Finish"}
              </button>
            )}
          </div>
        </form>

        <div className="text-center mt-3">
          <p className="small">
            Already have an account?{" "}
            <a
              href="/login"
              style={{ color: "#ff758c", textDecoration: "none" }}
            >
              Log in
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
