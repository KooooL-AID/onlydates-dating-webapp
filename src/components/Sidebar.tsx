import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

// Custom event type for TypeScript
interface SidebarStatusEvent extends CustomEvent {
  detail: {
    expanded: boolean;
  };
}

// Helper to dispatch custom events
const dispatchSidebarEvent = (expanded: boolean) => {
  const event = new CustomEvent("sidebarStatusChange", {
    detail: { expanded },
  }) as SidebarStatusEvent;
  window.dispatchEvent(event);
};

const Sidebar = () => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 992);
  const [isVisible, setIsVisible] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Check if current path is active
  const isActive = (path: string) => {
    return location.pathname === path;
  };

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      const wasMobile = isMobile;
      const newIsMobile = window.innerWidth < 992;
      setIsMobile(newIsMobile);

      // Auto-collapse on mobile resize
      if (newIsMobile) {
        setIsExpanded(false);
      }

      // If transitioning from mobile to desktop, notify of status
      if (wasMobile !== newIsMobile) {
        dispatchSidebarEvent(newIsMobile ? false : isExpanded);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isMobile, isExpanded]);

  // Notify about sidebar status changes
  useEffect(() => {
    if (!isMobile) {
      dispatchSidebarEvent(isExpanded);
    }
  }, [isExpanded, isMobile]);

  // Toggle sidebar visibility on mobile
  const toggleSidebar = () => {
    setIsVisible(!isVisible);
  };

  // Handle expand/collapse in desktop mode
  const toggleExpanded = () => {
    const newExpanded = !isExpanded;
    setIsExpanded(newExpanded);
    dispatchSidebarEvent(newExpanded);
  };

  const expandedWidth = "250px";
  const collapsedWidth = "70px";

  return (
    <>
      {/* Mobile toggle button */}
      {isMobile && (
        <button
          className="btn position-fixed d-lg-none"
          style={{
            bottom: "20px",
            right: "20px",
            zIndex: 1040,
            background: "linear-gradient(135deg, #ff758c, #ff7eb3)",
            color: "white",
            borderRadius: "50%",
            width: "50px",
            height: "50px",
            boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
            border: "none",
          }}
          onClick={toggleSidebar}
          aria-label="Toggle sidebar menu"
        >
          <i className={`ri-${isVisible ? "close" : "menu"}-line fs-4`}></i>
        </button>
      )}

      {/* Sidebar content */}
      <div
        className={`d-flex flex-column flex-shrink-0 p-3 text-white ${
          isMobile ? "sidebar-mobile" : ""
        }`}
        style={{
          width: isMobile
            ? expandedWidth
            : isExpanded
            ? expandedWidth
            : collapsedWidth,
          height: "100vh",
          background: "linear-gradient(135deg, #ff758c, #ff7eb3)",
          position: "fixed",
          top: "0",
          left: isMobile ? (isVisible ? "0" : `-${expandedWidth}`) : "0",
          paddingTop: "70px",
          zIndex: 1030,
          transition: "all 0.3s ease",
          overflow: "hidden",
          boxShadow:
            isExpanded || isVisible ? "0 0 20px rgba(0,0,0,0.1)" : "none",
        }}
        onMouseEnter={() => !isMobile && setIsExpanded(true)}
        onMouseLeave={() => !isMobile && setIsExpanded(false)}
      >
        <ul className="nav nav-pills flex-column mb-auto">
          <li className="nav-item mb-2">
            <Link
              to="/home"
              className={`nav-link ${
                isActive("/home") ? "active" : "text-white"
              } d-flex align-items-center px-2 position-relative`}
              style={{
                height: "45px",
                overflow: "hidden",
                borderRadius: "8px",
                transition: "all 0.2s ease",
              }}
            >
              <i
                className="ri-home-4-line fs-5"
                style={{ minWidth: "30px", textAlign: "center" }}
              ></i>
              <span
                style={{
                  opacity: isExpanded || isMobile ? 1 : 0,
                  marginLeft: "8px",
                  transition: "opacity 0.3s ease",
                  whiteSpace: "nowrap",
                }}
              >
                Home
              </span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link
              to="/matches"
              className={`nav-link ${
                isActive("/matches") ? "active" : "text-white"
              } d-flex align-items-center px-2 position-relative`}
              style={{
                height: "45px",
                overflow: "hidden",
                borderRadius: "8px",
                transition: "all 0.2s ease",
              }}
            >
              <i
                className="ri-heart-line fs-5"
                style={{ minWidth: "30px", textAlign: "center" }}
              ></i>
              <span
                style={{
                  opacity: isExpanded || isMobile ? 1 : 0,
                  marginLeft: "8px",
                  transition: "opacity 0.3s ease",
                  whiteSpace: "nowrap",
                }}
              >
                Matches
              </span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link
              to="/chat"
              className={`nav-link ${
                isActive("/chat") ? "active" : "text-white"
              } d-flex align-items-center px-2 position-relative`}
              style={{
                height: "45px",
                overflow: "hidden",
                borderRadius: "8px",
                transition: "all 0.2s ease",
              }}
            >
              <i
                className="ri-chat-3-line fs-5"
                style={{ minWidth: "30px", textAlign: "center" }}
              ></i>
              <span
                style={{
                  opacity: isExpanded || isMobile ? 1 : 0,
                  marginLeft: "8px",
                  transition: "opacity 0.3s ease",
                  whiteSpace: "nowrap",
                }}
              >
                Chat
              </span>
            </Link>
          </li>
          <li className="nav-item mb-2">
            <Link
              to="/profile"
              className={`nav-link ${
                isActive("/profile") ? "active" : "text-white"
              } d-flex align-items-center px-2 position-relative`}
              style={{
                height: "45px",
                overflow: "hidden",
                borderRadius: "8px",
                transition: "all 0.2s ease",
              }}
            >
              <i
                className="ri-user-line fs-5"
                style={{ minWidth: "30px", textAlign: "center" }}
              ></i>
              <span
                style={{
                  opacity: isExpanded || isMobile ? 1 : 0,
                  marginLeft: "8px",
                  transition: "opacity 0.3s ease",
                  whiteSpace: "nowrap",
                }}
              >
                Profile
              </span>
            </Link>
          </li>
          <li className="nav-item mt-auto">
            <Link
              to="/logout"
              className={`nav-link ${
                isActive("/logout") ? "active" : "text-white"
              } d-flex align-items-center px-2 position-relative`}
              style={{
                height: "45px",
                overflow: "hidden",
                borderRadius: "8px",
                marginTop: "20px",
                transition: "all 0.2s ease",
              }}
            >
              <i
                className="ri-logout-box-line fs-5"
                style={{ minWidth: "30px", textAlign: "center" }}
              ></i>
              <span
                style={{
                  opacity: isExpanded || isMobile ? 1 : 0,
                  marginLeft: "8px",
                  transition: "opacity 0.3s ease",
                  whiteSpace: "nowrap",
                }}
              >
                Logout
              </span>
            </Link>
          </li>
        </ul>

        {/* Expand/collapse button for desktop - Optional */}
        {!isMobile && (
          <button
            className="btn btn-sm text-white align-self-center mt-4"
            style={{
              background: "rgba(255,255,255,0.2)",
              border: "none",
              borderRadius: "5px",
              width: "30px",
              height: "30px",
              padding: "0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              opacity: isExpanded ? 1 : 0,
              transition: "opacity 0.3s ease",
            }}
            onClick={toggleExpanded}
            aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
          >
            <i
              className={`ri-${isExpanded ? "arrow-left" : "arrow-right"}-line`}
            ></i>
          </button>
        )}
      </div>

      {/* Overlay for mobile sidebar */}
      {isMobile && isVisible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            zIndex: 1020,
            backdropFilter: "blur(2px)",
          }}
          onClick={toggleSidebar}
          aria-label="Close sidebar"
        />
      )}
    </>
  );
};

export default Sidebar;
          