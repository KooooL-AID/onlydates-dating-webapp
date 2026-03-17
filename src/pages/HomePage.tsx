import { Link } from "react-router-dom";

const HomePage = () => {
  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{
        background:
          "linear-gradient(135deg, #ff9a9e 0%, #fad0c4 50%, #fecfef 100%)",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-light bg-transparent">
        <div className="container py-3">
          <Link to="/" className="navbar-brand d-flex align-items-center">
            <i
              className="ri-heart-3-fill me-2"
              style={{ fontSize: "1.5rem", color: "#ff758c" }}
            ></i>
            <span className="fw-bold" style={{ color: "#ff758c" }}>
              OnlyDates
            </span>
          </Link>
          <div className="d-flex">
            <Link
              to="/login"
              className="btn btn-sm btn-outline-light me-2 px-3 rounded-pill"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="btn btn-sm px-3 rounded-pill"
              style={{
                background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                color: "white",
                border: "none",
              }}
            >
              Sign Up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="container flex-grow-1 d-flex flex-column">
        <div className="row align-items-center justify-content-between my-5 py-5">
          <div className="col-lg-6 text-center text-lg-start mb-5 mb-lg-0">
            <div className="mb-4">
              <i
                className="ri-heart-3-fill"
                style={{ fontSize: "4rem", color: "#ff758c" }}
              ></i>
            </div>
            <h1 className="fw-bold text-white display-4 mb-3">
              Find Your Perfect Match
            </h1>
            <p className="text-white lead mb-4">
              Discover meaningful connections with like-minded individuals.
              Start your journey to find love today!
            </p>
            <div className="d-flex flex-column flex-sm-row gap-3">
              <Link
                to="/register"
                className="btn btn-lg px-4 py-3"
                style={{
                  background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  color: "white",
                  border: "none",
                  borderRadius: "12px",
                  boxShadow: "0 4px 15px rgba(255, 117, 140, 0.3)",
                }}
              >
                <i className="ri-user-add-line me-2"></i> Create Account
              </Link>
              <Link
                to="/login"
                className="btn btn-lg btn-outline-light px-4 py-3"
                style={{
                  borderRadius: "12px",
                  borderWidth: "2px",
                }}
              >
                <i className="ri-login-circle-line me-2"></i> Sign In
              </Link>
            </div>
          </div>
          <div className="col-lg-5 d-none d-lg-block">
            <div className="position-relative">
              <div
                className="card border-0 shadow-lg p-0 rounded-4 overflow-hidden"
                style={{
                  transform: "rotate(2deg)",
                  maxWidth: "400px",
                  margin: "0 auto",
                }}
              >
                <div
                  className="card-header p-3 border-0 text-center"
                  style={{
                    background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                    color: "white",
                  }}
                >
                  <i className="ri-user-heart-fill me-2"></i>
                  <span className="fw-bold">Perfect Match</span>
                </div>
                <div className="card-body p-0">
                  <div className="bg-white p-3">
                    <div
                      className="rounded-4 overflow-hidden mb-3"
                      style={{ height: "200px", backgroundColor: "#f8f9fa" }}
                    >
                      <div className="w-100 h-100 d-flex align-items-center justify-content-center">
                        <i
                          className="ri-image-fill"
                          style={{ fontSize: "3rem", color: "#dee2e6" }}
                        ></i>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <h5 className="mb-0">Sarah, 28</h5>
                      <span
                        className="badge rounded-pill"
                        style={{ backgroundColor: "#ff758c" }}
                      >
                        <i className="ri-map-pin-line me-1"></i> 2 miles away
                      </span>
                    </div>
                    <p className="text-muted small mb-3">
                      Loves hiking, photography, and good coffee. Looking for
                      someone who enjoys adventures!
                    </p>
                    <div className="d-flex gap-2 mb-3">
                      <span className="badge rounded-pill bg-light text-dark">
                        Hiking
                      </span>
                      <span className="badge rounded-pill bg-light text-dark">
                        Photography
                      </span>
                      <span className="badge rounded-pill bg-light text-dark">
                        Coffee
                      </span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <button className="btn btn-sm btn-light">
                        <i className="ri-close-line"></i>
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{ backgroundColor: "#ff758c", color: "white" }}
                      >
                        <i className="ri-heart-fill"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold text-white">Why Choose OnlyDates?</h2>
          <p className="text-white-50">Features that make us different</p>
        </div>
        <div className="row g-4">
          <div className="col-lg-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body text-center p-4">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{
                    width: "70px",
                    height: "70px",
                    background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  }}
                >
                  <i
                    className="ri-chat-smile-2-fill text-white"
                    style={{ fontSize: "2rem" }}
                  ></i>
                </div>
                <h4 className="fw-bold mb-3" style={{ color: "#ff758c" }}>
                  Real-Time Chat
                </h4>
                <p className="text-muted mb-0">
                  Connect instantly with matches and enjoy seamless messaging
                  with our real-time chat feature.
                </p>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body text-center p-4">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{
                    width: "70px",
                    height: "70px",
                    background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  }}
                >
                  <i
                    className="ri-user-heart-fill text-white"
                    style={{ fontSize: "2rem" }}
                  ></i>
                </div>
                <h4 className="fw-bold mb-3" style={{ color: "#ff758c" }}>
                  Genuine Connections
                </h4>
                <p className="text-muted mb-0">
                  Our matching algorithm ensures you connect with people who
                  share your interests and values.
                </p>
              </div>
            </div>
          </div>
          <div className="col-lg-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body text-center p-4">
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3"
                  style={{
                    width: "70px",
                    height: "70px",
                    background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                  }}
                >
                  <i
                    className="ri-map-pin-2-fill text-white"
                    style={{ fontSize: "2rem" }}
                  ></i>
                </div>
                <h4 className="fw-bold mb-3" style={{ color: "#ff758c" }}>
                  Find Local Matches
                </h4>
                <p className="text-muted mb-0">
                  Discover potential matches nearby and never miss out on
                  meeting someone special in your area.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials */}
      <div className="container py-5">
        <div className="text-center mb-5">
          <h2 className="fw-bold text-white">Success Stories</h2>
          <p className="text-white-50">From our happy couples</p>
        </div>
        <div className="row">
          <div className="col-md-6 col-lg-4 mb-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="rounded-circle bg-light d-flex align-items-center justify-content-center"
                    style={{ width: "50px", height: "50px" }}
                  >
                    <i
                      className="ri-user-fill"
                      style={{ fontSize: "1.5rem", color: "#ff758c" }}
                    ></i>
                  </div>
                  <div className="ms-3">
                    <h5 className="mb-0">Mike & Jessica</h5>
                    <p className="text-muted small mb-0">
                      Together for 2 years
                    </p>
                  </div>
                </div>
                <p className="fst-italic text-muted mb-0">
                  "We matched on OnlyDates and instantly hit it off. Two years
                  later, we're engaged and couldn't be happier!"
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-6 col-lg-4 mb-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="rounded-circle bg-light d-flex align-items-center justify-content-center"
                    style={{ width: "50px", height: "50px" }}
                  >
                    <i
                      className="ri-user-fill"
                      style={{ fontSize: "1.5rem", color: "#ff758c" }}
                    ></i>
                  </div>
                  <div className="ms-3">
                    <h5 className="mb-0">David & Rachel</h5>
                    <p className="text-muted small mb-0">Together for 1 year</p>
                  </div>
                </div>
                <p className="fst-italic text-muted mb-0">
                  "OnlyDates helped us find each other when we were both looking
                  for something real. Best decision we ever made!"
                </p>
              </div>
            </div>
          </div>
          <div className="col-md-6 col-lg-4 mb-4">
            <div className="card border-0 rounded-4 shadow-sm h-100">
              <div className="card-body p-4">
                <div className="d-flex align-items-center mb-3">
                  <div
                    className="rounded-circle bg-light d-flex align-items-center justify-content-center"
                    style={{ width: "50px", height: "50px" }}
                  >
                    <i
                      className="ri-user-fill"
                      style={{ fontSize: "1.5rem", color: "#ff758c" }}
                    ></i>
                  </div>
                  <div className="ms-3">
                    <h5 className="mb-0">Alex & Jordan</h5>
                    <p className="text-muted small mb-0">
                      Together for 3 years
                    </p>
                  </div>
                </div>
                <p className="fst-italic text-muted mb-0">
                  "We were surprised by how quickly we connected through
                  OnlyDates. Now we're living together and planning our future!"
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="text-center mt-4">
          <Link
            to="/register"
            className="btn btn-lg px-4 py-3"
            style={{
              background: "linear-gradient(to right, #ff758c, #ff7eb3)",
              color: "white",
              border: "none",
              borderRadius: "12px",
              boxShadow: "0 4px 15px rgba(255, 117, 140, 0.3)",
            }}
          >
            Join OnlyDates Today <i className="ri-arrow-right-line ms-2"></i>
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white py-4 mt-5">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6 text-center text-md-start mb-3 mb-md-0">
              <div className="d-flex align-items-center justify-content-center justify-content-md-start">
                <i
                  className="ri-heart-3-fill me-2"
                  style={{ fontSize: "1.5rem", color: "#ff758c" }}
                ></i>
                <span className="fw-bold" style={{ color: "#ff758c" }}>
                  OnlyDates
                </span>
              </div>
              <p className="text-muted small mb-0 mt-2">
                © 2025 OnlyDates. All rights reserved.
              </p>
            </div>
            <div className="col-md-6 text-center text-md-end">
              <div className="d-flex justify-content-center justify-content-md-end gap-3">
                <a href="#" className="text-muted">
                  <i className="ri-facebook-fill"></i>
                </a>
                <a href="#" className="text-muted">
                  <i className="ri-instagram-fill"></i>
                </a>
                <a href="#" className="text-muted">
                  <i className="ri-twitter-fill"></i>
                </a>
              </div>
              <div className="mt-2">
                <a href="#" className="text-muted small me-3">
                  Privacy Policy
                </a>
                <a href="#" className="text-muted small me-3">
                  Terms of Service
                </a>
                <a href="#" className="text-muted small">
                  Contact Us
                </a>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
