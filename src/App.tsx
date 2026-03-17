import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useEffect, useState } from "react";
import { auth } from "./services/firebaseConfig";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import HomePage from "./pages/HomePage";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Matches from "./pages/Matches";
import Chat from "./pages/Chat";
import Profile from "./pages/Profile";
import Logout from "./pages/Logout";
import "bootstrap/dist/css/bootstrap.min.css";
import SwipeCard from "./components/SwipeCard";
import "./styles/swipeStyles.css";

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1">
        <Navbar />
        <div className="container mt-4">{children}</div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(setUser);
    return () => unsubscribe();
  }, []);

  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/logout" element={<Logout />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/home"
          element={
            <Layout>
              <Home />
            </Layout>
          }
        />
        <Route path="/homepage" element={<HomePage />} />
        <Route
          path="/matches"
          element={
            <Layout>
              <Matches />
            </Layout>
          }
        />

        {/* Add a route for /chat without parameters */}
        <Route
          path="/chat"
          element={
            <Layout>
              <Chat />
            </Layout>
          }
        />

        {/* Keep the routes with parameters */}
        <Route
          path="/chat/:id"
          element={
            <Layout>
              <Chat />
            </Layout>
          }
        />
        <Route
          path="/chat/:username"
          element={
            <Layout>
              <Chat />
            </Layout>
          }
        />

        <Route
          path="/profile"
          element={
            <Layout>
              <Profile />
            </Layout>
          }
        />
        <Route
          path="/navbar"
          element={
            <Layout>
              <Navbar />
            </Layout>
          }
        />
        <Route
          path="/sidebar"
          element={
            <Layout>
              <Sidebar />
            </Layout>
          }
        />
        <Route
          path="/swipecard"
          element={
            <SwipeCard
              name={"Demo User"}
              age={28}
              image={"/api/placeholder/300/400?text=Demo"}
              bio={"This is a demo profile for testing"}
              location={"Test Location"}
            />
          }
        />
        {/* Protected routes preserved for future implementation */}
        {/* ... */}
      </Routes>
    </Router>
  );
}

export default App;
