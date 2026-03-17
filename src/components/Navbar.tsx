import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav
      className="navbar navbar-expand-lg fixed-top"
      style={{
        background: "linear-gradient(to right, #ff758c, #ff7eb3)",
        padding: "10px",
      }}
    >
      <div className="container">
        {/* Clickable Logo */}
        <Link
          className="navbar-brand d-flex align-items-center text-white fw-bold fs-5 fs-lg-4"
          to="/homepage"
        >
          <i
            className="ri-heart-3-fill me-2"
            style={{ fontSize: "1.25rem" }}
          ></i>{" "}
          OnlyDates
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          className="navbar-toggler border-0"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <i className="ri-menu-line text-white fs-3"></i>
        </button>

        {/* Navbar Links */}
        <div
          className="collapse navbar-collapse justify-content-end"
          id="navbarNav"
        >
          <ul className="navbar-nav">
            <li className="nav-item">
              <Link
                className="nav-link text-white fs-6 fs-md-5 py-2"
                to="/matches"
              >
                <i className="ri-heart-line me-1"></i> Matches
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link text-white fs-6 fs-md-5 py-2"
                to="/chat"
              >
                <i className="ri-chat-3-line me-1"></i> Chat
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link text-white fs-6 fs-md-5 py-2"
                to="/profile"
              >
                <i className="ri-user-line me-1"></i> Profile
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className="nav-link text-white fs-6 fs-md-5 py-2"
                to="/logout"
              >
                <i className="ri-logout-box-line me-1"></i> Logout
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
