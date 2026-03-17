import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { auth, db } from "../services/firebaseConfig"; // Import auth and db
import {
  doc,
  getDoc,
  getDocs,
  collection,
  query,
  where,
  limit,
  updateDoc,
  arrayUnion,
  arrayRemove,
  DocumentData,
} from "firebase/firestore";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";

// Import User interface and mock data
import mockUsersData, { User, getDemoCurrentUser } from "../data/mockUsers";
import SwipeInterface from "../components/SwipeInterface";
import defaultProfileImage from "../images/default-female.jpg"; // Ensure this path is correct

// --- Styles (keep as is) ---
const styles = {
  hoverShadow: { transition: "all 0.3s ease" },
  profileImage: { height: "220px", objectFit: "cover" as const },
  cardBadge: {
    position: "absolute" as const,
    top: 0,
    right: 0,
    margin: "8px",
  },
};

// --- Helper Functions ---
// Type guard to check if an object is a User
const isUser = (obj: any): obj is User => {
  return (
    obj &&
    typeof obj.uid === "string" &&
    typeof obj.name === "string" &&
    typeof obj.age === "number" &&
    typeof obj.gender === "string"
  );
};
const mapDocDataToUser = (docData: DocumentData, uid: string): User | null => {
  if (!docData) return null;

  try {
    const user: User = {
      uid: uid,
      name: docData.name || docData.displayName || "Unknown",
      age:
        typeof docData.age === "string"
          ? parseInt(docData.age) || 0
          : docData.age || 0,
      gender: docData.gender || "Unknown",
      genderPreference: docData.genderPreference || "Any",
      location: docData.location || "Unknown",
      interests: Array.isArray(docData.interests) ? docData.interests : [],
      imageUrl: docData.imageUrl || docData.profileImage || "",
      bio: docData.bio || "",
      isMock: docData.isMock || false,
      likedUids: Array.isArray(docData.likedUids) ? docData.likedUids : [],
      starredUids: Array.isArray(docData.starredUids)
        ? docData.starredUids
        : [],
    };

    // Basic validation
    if (typeof user.name === "string" && typeof user.uid === "string") {
      return user;
    }

    return null;
  } catch (err) {
    console.error("Error mapping user data:", err);
    return null;
  }
};
// --- Component ---
const Matches = () => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [usersToSwipe, setUsersToSwipe] = useState<User[]>([]);
  const [likedUsers, setLikedUsers] = useState<User[]>([]);
  const [starredUsers, setStarredUsers] = useState<User[]>([]);
  const [activeTab, setActiveTab] = useState<"swipe" | "likes" | "stars">(
    "swipe"
  );
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  // --- Fetch Full User Objects Helper ---
  const fetchFullUsers = useCallback(
    async (uids: string[]): Promise<User[]> => {
      if (!uids || uids.length === 0) return [];
      const fetchedUsers: User[] = [];
      // Fetch users in chunks if needed, but for small lists, parallel fetching is fine
      const userPromises = uids.map(async (uid) => {
        try {
          const userDocRef = doc(db, "users", uid);
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const mappedUser = mapDocDataToUser(userDocSnap.data(), uid);
            if (mappedUser) {
              fetchedUsers.push(mappedUser);
            }
          } else {
            console.warn(
              `User document not found for liked/starred UID: ${uid}`
            );
          }
        } catch (err) {
          console.error(`Error fetching user details for UID ${uid}:`, err);
        }
      });
      await Promise.all(userPromises);
      return fetchedUsers;
    },
    []
  );

  // --- Auth State Listener ---
  useEffect(() => {
    setIsLoading(true);
    setError(null);
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        // --- User is Logged In ---
        console.log("User logged in:", user.uid);
        try {
          // 1. Fetch Current User's Profile Data
          const userDocRef = doc(db, "users", user.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (!userDocSnap.exists()) {
            throw new Error(
              "User profile not found in Firestore. Please complete registration."
            );
            // Or navigate("/profile-setup");
          }

          const currentLogedInUser = mapDocDataToUser(
            userDocSnap.data(),
            user.uid
          );
          if (!currentLogedInUser) {
            throw new Error("Failed to map current user data.");
          }
          setCurrentUser(currentLogedInUser);
          const userData = currentLogedInUser; // Use the already mapped user data

          // 2. Fetch Liked/Starred UIDs from Firestore
          const likedUids: string[] = userData.likedUids || []; // Assuming these fields exist
          const starredUids: string[] = userData.starredUids || [];
          const skippedUids: string[] = userData.skippedUids || []; // Add if you track skips

          // 3. Fetch Potential Matches from Firestore
          const allUserInteractions = [
            ...likedUids,
            ...starredUids,
            ...skippedUids,
            user.uid,
          ]; // Don't swipe self or interacted users

          const usersRef = collection(db, "users");
          // Basic query: Get users not interacted with, limit results.
          // ADD Filtering based on currentUser.genderPreference vs user.gender
          // ADD Filtering based on location proximity (more complex)
          const q = query(
            usersRef,
            where(
              "uid",
              "not-in",
              allUserInteractions.length > 0 ? allUserInteractions : [user.uid]
            ), // 'not-in' needs at least one value
            limit(20) // Limit the number of potential matches fetched
          );

          const querySnapshot = await getDocs(q);
          const potentialMatches: User[] = [];
          querySnapshot.forEach((docSnap) => {
            const mappedUser = mapDocDataToUser(docSnap.data(), docSnap.id);
            if (mappedUser) {
              // **ADD Preference Filtering Here**
              // Example: Simple gender preference check
              // if (
              //   (currentLogedInUser.genderPreference === "Any") ||
              //   (currentLogedInUser.genderPreference === mappedUser.gender)
              // ) {
              //      potentialMatches.push(mappedUser);
              // }
              potentialMatches.push(mappedUser); // Add without filter for now
            }
          });
          setUsersToSwipe(potentialMatches);
          console.log("Fetched potential matches:", potentialMatches.length);

          // 4. Fetch full user objects for liked/starred lists
          setLikedUsers(await fetchFullUsers(likedUids));
          setStarredUsers(await fetchFullUsers(starredUids));
          console.log("Fetched liked/starred full user objects.");
        } catch (err: any) {
          console.error("Error fetching data for logged-in user:", err);
          setError(
            err.message || "Failed to load user data. Please try again later."
          );
          // Optionally clear state or revert to mock data on error
          setCurrentUser(null);
          setUsersToSwipe([]);
          setLikedUsers([]);
          setStarredUsers([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        // --- User is Logged Out / Using Mock Data ---
        console.log("User logged out or not available. Using mock data.");
        // In the logged out section of your auth listener:
        setCurrentUser({
          ...getDemoCurrentUser(),
          isMock: true, // Explicitly mark as mock
        });

        // Filter mock users: exclude the demo current user and ensure they're mock users
        setUsersToSwipe(
          mockUsersData.filter(
            (u) => u.uid !== getDemoCurrentUser().uid && u.isMock
          )
        );

        // Load liked/starred from localStorage for mock session
        try {
          const savedLiked = localStorage.getItem("mockLikedUsers");
          const savedStarred = localStorage.getItem("mockStarredUsers");
          const parsedLiked: User[] = savedLiked ? JSON.parse(savedLiked) : [];
          const parsedStarred: User[] = savedStarred
            ? JSON.parse(savedStarred)
            : [];

          // Filter out any non-user objects just in case localStorage got corrupted
          setLikedUsers(parsedLiked.filter(isUser));
          setStarredUsers(parsedStarred.filter(isUser));
        } catch (e) {
          console.error("Error parsing mock users from localStorage:", e);
          localStorage.removeItem("mockLikedUsers");
          localStorage.removeItem("mockStarredUsers");
          setLikedUsers([]);
          setStarredUsers([]);
        }

        setIsLoading(false);
        setError(null); // Clear any previous errors
      }
    });

    return () => unsubscribe(); // Cleanup listener on component unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchFullUsers]); // Add fetchFullUsers dependency

  // --- Sidebar Listener (keep as is) ---
  useEffect(() => {
    const handleSidebarStatus = (e: CustomEvent) => {
      setSidebarExpanded(e.detail.expanded);
    };
    window.addEventListener(
      "sidebarStatusChange",
      handleSidebarStatus as EventListener
    );
    return () =>
      window.removeEventListener(
        "sidebarStatusChange",
        handleSidebarStatus as EventListener
      );
  }, []);

  // --- Interaction Handlers ---
  const handleLike = async (targetUser: User) => {
    if (!currentUser) return; // Should not happen if logic is correct

    // Optimistic UI update
    setUsersToSwipe((prev) => prev.filter((u) => u.uid !== targetUser.uid));
    if (!likedUsers.some((u) => u.uid === targetUser.uid)) {
      setLikedUsers((prev) => [...prev, targetUser]);
    }

    if (firebaseUser) {
      // Logged In: Update Firestore
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await updateDoc(userDocRef, {
          likedUids: arrayUnion(targetUser.uid), // Add UID to liked array
          // Optionally remove from skipped if re-liking:
          // skippedUids: arrayRemove(targetUser.uid)
        });
        console.log("Firestore updated: Liked", targetUser.name);
      } catch (err) {
        console.error("Error updating Firestore on like:", err);
        setError("Failed to save like. Please try again.");
        // Revert optimistic update on error
        setLikedUsers((prev) => prev.filter((u) => u.uid !== targetUser.uid));
        // Potentially add user back to swipe list if needed
      }
    } else {
      // Logged Out: Update localStorage
      const updatedLiked = [...likedUsers, targetUser];
      localStorage.setItem(
        "mockLikedUsers",
        JSON.stringify(updatedLiked.filter(isUser))
      ); // Save only valid users
      // Update state (already done optimistically)
      console.log("LocalStorage updated: Liked", targetUser.name);
    }
  };

  const handleStar = async (targetUser: User) => {
    if (!currentUser) return;

    // Optimistic UI update
    setUsersToSwipe((prev) => prev.filter((u) => u.uid !== targetUser.uid));
    if (!starredUsers.some((u) => u.uid === targetUser.uid)) {
      setStarredUsers((prev) => [...prev, targetUser]);
    }

    if (firebaseUser) {
      // Logged In: Update Firestore
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await updateDoc(userDocRef, {
          starredUids: arrayUnion(targetUser.uid),
          // skippedUids: arrayRemove(targetUser.uid)
        });
        console.log("Firestore updated: Starred", targetUser.name);
      } catch (err) {
        console.error("Error updating Firestore on star:", err);
        setError("Failed to save star. Please try again.");
        // Revert optimistic update
        setStarredUsers((prev) => prev.filter((u) => u.uid !== targetUser.uid));
      }
    } else {
      // Logged Out: Update localStorage
      const updatedStarred = [...starredUsers, targetUser];
      localStorage.setItem(
        "mockStarredUsers",
        JSON.stringify(updatedStarred.filter(isUser))
      );
      // Update state (already done optimistically)
      console.log("LocalStorage updated: Starred", targetUser.name);
    }
  };

  const handleSkip = async (targetUser: User) => {
    if (!currentUser) return;

    // Optimistic UI update
    setUsersToSwipe((prev) => prev.filter((u) => u.uid !== targetUser.uid));

    if (firebaseUser) {
      // Logged In: Update Firestore (optional, if tracking skips)
      // try {
      //   const userDocRef = doc(db, "users", firebaseUser.uid);
      //   await updateDoc(userDocRef, {
      //     skippedUids: arrayUnion(targetUser.uid)
      //   });
      //   console.log("Firestore updated: Skipped", targetUser.name);
      // } catch (err) {
      //   console.error("Error updating Firestore on skip:", err);
      //   // Don't usually need to revert skip UI on error
      // }
      console.log("Skipped (logged in):", targetUser.name); // Just log for now
    } else {
      // Logged Out: No persistent skip tracking needed typically
      console.log("Skipped (mock):", targetUser.name);
    }
  };

  const startChat = (targetUser: User) => {
    if (!currentUser) {
      setError("Cannot start chat: Current user not identified.");
      return;
    }
    // Ensure consistent chat path (e.g., always sender_receiver)
    const chatId = `${currentUser.uid}_${targetUser.uid}`;
    console.log(`Navigating to chat: /chat/${chatId}`);
    navigate(`/chat/${chatId}`);
  };

  // --- List Modification Handlers ---
  const removeFromLiked = async (userId: string) => {
    // Optimistic UI update
    const userToRemove = likedUsers.find((u) => u.uid === userId);
    setLikedUsers((prev) => prev.filter((user) => user.uid !== userId));

    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await updateDoc(userDocRef, {
          likedUids: arrayRemove(userId),
        });
        console.log("Firestore updated: Removed like for", userId);
        // Optionally add back to swipe list if they weren't starred/skipped
        // if (userToRemove && !starredUsers.some(su => su.uid === userId) /* && !skipped */ ) {
        //     setUsersToSwipe(prev => [userToRemove, ...prev]);
        // }
      } catch (err) {
        console.error("Error removing like from Firestore:", err);
        setError("Failed to remove like. Please try again.");
        // Revert UI
        if (userToRemove) setLikedUsers((prev) => [...prev, userToRemove]);
      }
    } else {
      const updatedLiked = likedUsers.filter((user) => user.uid !== userId);
      localStorage.setItem(
        "mockLikedUsers",
        JSON.stringify(updatedLiked.filter(isUser))
      );
      console.log("LocalStorage updated: Removed like for", userId);
      // Optionally add back to swipe list
      // if (userToRemove) {
      //      setUsersToSwipe(prev => [userToRemove, ...prev]);
      // }
    }
  };

  const removeFromStarred = async (userId: string) => {
    // Optimistic UI update
    const userToRemove = starredUsers.find((u) => u.uid === userId);
    setStarredUsers((prev) => prev.filter((user) => user.uid !== userId));

    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        await updateDoc(userDocRef, {
          starredUids: arrayRemove(userId),
        });
        console.log("Firestore updated: Removed star for", userId);
        // Optionally add back to swipe list
        // if (userToRemove && !likedUsers.some(lu => lu.uid === userId) /* && !skipped */ ) {
        //     setUsersToSwipe(prev => [userToRemove, ...prev]);
        // }
      } catch (err) {
        console.error("Error removing star from Firestore:", err);
        setError("Failed to remove star. Please try again.");
        // Revert UI
        if (userToRemove) setStarredUsers((prev) => [...prev, userToRemove]);
      }
    } else {
      const updatedStarred = starredUsers.filter((user) => user.uid !== userId);
      localStorage.setItem(
        "mockStarredUsers",
        JSON.stringify(updatedStarred.filter(isUser))
      );
      console.log("LocalStorage updated: Removed star for", userId);
      // Optionally add back to swipe list
      // if (userToRemove) {
      //      setUsersToSwipe(prev => [userToRemove, ...prev]);
      // }
    }
  };

  const moveToLiked = async (user: User) => {
    // This involves removing from starred AND adding to liked if not already liked.
    // Do starred removal first optimistically
    setStarredUsers((prev) => prev.filter((u) => u.uid !== user.uid));
    // Add to liked optimistically if not already there
    if (!likedUsers.some((u) => u.uid === user.uid)) {
      setLikedUsers((prev) => [...prev, user]);
    }

    if (firebaseUser) {
      try {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        // Update both fields in one go
        await updateDoc(userDocRef, {
          starredUids: arrayRemove(user.uid),
          likedUids: arrayUnion(user.uid), // arrayUnion handles duplicates gracefully
        });
        console.log(
          "Firestore updated: Moved",
          user.name,
          "from starred to liked"
        );
      } catch (err) {
        console.error(
          "Error moving user from starred to liked in Firestore:",
          err
        );
        setError("Failed to move user. Please try again.");
        // Revert UI changes
        if (!starredUsers.some((u) => u.uid === user.uid)) {
          // If it wasn't originally starred (before optimistic update)
          setStarredUsers((prev) => [...prev, user]);
        }
        if (!likedUsers.some((u) => u.uid === user.uid)) {
          // If it wasn't originally liked
          setLikedUsers((prev) => prev.filter((u) => u.uid !== user.uid));
        }
      }
    } else {
      // Update local storage
      const updatedStarred = starredUsers.filter((u) => u.uid !== user.uid);
      const updatedLiked = likedUsers.some((u) => u.uid === user.uid)
        ? likedUsers
        : [...likedUsers, user];
      localStorage.setItem(
        "mockStarredUsers",
        JSON.stringify(updatedStarred.filter(isUser))
      );
      localStorage.setItem(
        "mockLikedUsers",
        JSON.stringify(updatedLiked.filter(isUser))
      );
      console.log(
        "LocalStorage updated: Moved",
        user.name,
        "from starred to liked"
      );
    }
  };

  // --- Helper for Profile Image ---
  const getProfileImage = (imageUrl: string | undefined) => {
    // If empty or undefined, use default
    if (!imageUrl) return defaultProfileImage;

    // If it's a mock user and image starts with /images, use as-is
    if (imageUrl.startsWith("/images")) {
      return imageUrl;
    }

    // For non-mock users or other cases, use the provided URL or default
    return imageUrl || defaultProfileImage;
  };

  // --- Hover Handlers (keep as is) ---
  const handleMouseEnter = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(hover: hover)").matches) {
      e.currentTarget.style.transform = "translateY(-5px)";
      e.currentTarget.style.boxShadow = "0 10px 20px rgba(0,0,0,0.1)";
    }
  };
  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(hover: hover)").matches) {
      e.currentTarget.style.transform = "translateY(0)";
      e.currentTarget.style.boxShadow = "0 .125rem .25rem rgba(0,0,0,.075)";
    }
  };

  // --- Dynamic Container Class (keep as is) ---
  const containerClass = `container-fluid py-4 px-2 px-sm-3 px-lg-4 ${
    sidebarExpanded ? "ps-sidebar-expanded" : "ps-sidebar-collapsed"
  }`;

  // --- Render Logic ---
  if (isLoading) {
    return (
      <div className="container vh-100 d-flex justify-content-center align-items-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container vh-100 d-flex flex-column justify-content-center align-items-center">
        <div className="alert alert-danger text-center">
          <i className="bi bi-exclamation-triangle-fill me-2"></i>
          <strong>Error:</strong> {error}
          {firebaseUser && error.includes("profile not found") && (
            <button
              className="btn btn-warning btn-sm ms-3"
              onClick={() => navigate("/profile")}
            >
              Setup Profile
            </button>
          )}
          {!firebaseUser && (
            <button
              className="btn btn-primary btn-sm ms-3"
              onClick={() => navigate("/login")}
            >
              Login
            </button>
          )}
        </div>
      </div>
    );
  }

  if (!currentUser) {
    // This case might occur briefly or if there's an unhandled error during auth check/fetch
    return (
      <div className="container vh-100 d-flex justify-content-center align-items-center">
        <div className="alert alert-warning">Checking user status...</div>
      </div>
    );
  }

  return (
    <div
      className={containerClass}
      style={{
        marginLeft:
          window.innerWidth >= 992 ? (sidebarExpanded ? "250px" : "70px") : "0",
        transition: "margin-left 0.3s ease",
      }}
    >
      {/* --- Navigation Tabs (minor update: use state variable length) --- */}
      <div className="row mb-4">
        <div className="col-12">
          <ul className="nav nav-pills nav-fill shadow-sm rounded overflow-hidden">
            {/* Swipe Tab */}
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "swipe" ? "active" : ""
                } fw-bold py-2 py-sm-3`}
                onClick={() => setActiveTab("swipe")}
              >
                <i className="bi bi-search me-1 me-sm-2"></i>
                <span className="d-none d-sm-inline">Find</span> Matches
              </button>
            </li>
            {/* Liked Tab */}
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "likes" ? "active" : ""
                } fw-bold py-2 py-sm-3 position-relative`} // Added position-relative for badge positioning
                onClick={() => setActiveTab("likes")}
              >
                <i className="bi bi-heart me-1 me-sm-2"></i>
                <span className="d-none d-sm-inline">Liked</span>{" "}
                {likedUsers.length > 0 && ( // Conditionally render badge
                  <span
                    className="badge bg-danger rounded-pill position-absolute top-0 start-100 translate-middle"
                    style={{ marginTop: "0.5rem" }}
                  >
                    {likedUsers.length}
                    <span className="visually-hidden">liked users</span>
                  </span>
                )}
              </button>
            </li>
            {/* Starred Tab */}
            <li className="nav-item">
              <button
                className={`nav-link ${
                  activeTab === "stars" ? "active" : ""
                } fw-bold py-2 py-sm-3 position-relative`}
                onClick={() => setActiveTab("stars")}
              >
                <i className="bi bi-star me-1 me-sm-2"></i>
                <span className="d-none d-sm-inline">Starred</span>{" "}
                {starredUsers.length > 0 && (
                  <span
                    className="badge bg-warning rounded-pill position-absolute top-0 start-100 translate-middle"
                    style={{ marginTop: "0.5rem" }}
                  >
                    {starredUsers.length}
                    <span className="visually-hidden">starred users</span>
                  </span>
                )}
              </button>
            </li>
          </ul>
        </div>
      </div>

      {/* --- Content Area --- */}
      {activeTab === "swipe" && (
        <div className="row justify-content-center">
          <div className="col-12 col-md-10 col-lg-8 col-xl-6 text-center">
            <div className="card shadow">
              <div className="card-body p-2 p-sm-3">
                {usersToSwipe.length > 0 ? (
                  <SwipeInterface
                    // Pass the dynamic list of users to swipe
                    users={usersToSwipe}
                    // Pass the current user (needed for context/filtering in SwipeInterface if any)
                    // currentUser={currentUser} // Pass if SwipeInterface needs it
                    onLike={handleLike}
                    onStar={handleStar}
                    onSkip={handleSkip}
                  />
                ) : (
                  <div className="p-5 text-center text-muted">
                    <i className="bi bi-person-check display-4 mb-3"></i>
                    <p className="fs-5">No new users to swipe right now.</p>
                    <p>Check back later or broaden your preferences!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "likes" && (
        <div className="row">
          <div className="col-12">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="m-0">
                <i className="bi bi-heart-fill text-danger me-2"></i>Liked
                Profiles
              </h3>
              {likedUsers.length > 0 && (
                <span className="badge bg-danger rounded-pill fs-6">
                  {likedUsers.length}
                </span>
              )}
            </div>
            {/* Content */}
            {likedUsers.length === 0 ? (
              <div className="alert alert-info shadow-sm">
                <i className="bi bi-info-circle me-2"></i>
                You haven't liked anyone yet. Start swiping!
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3 g-md-4">
                {/* Map over likedUsers */}
                {likedUsers.map((user) => (
                  <div className="col" key={`liked-${user.uid}`}>
                    {" "}
                    {/* Unique key */}
                    <div
                      className="card h-100 shadow-sm"
                      style={styles.hoverShadow}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                    >
                      {/* Image */}
                      <div className="position-relative">
                        <img
                          src={getProfileImage(user.imageUrl)} // Use imageUrl
                          className="card-img-top"
                          alt={user.name}
                          style={styles.profileImage}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = defaultProfileImage;
                          }}
                        />
                        <span
                          className="badge bg-light text-dark"
                          style={styles.cardBadge}
                        >
                          {user.age}
                        </span>
                      </div>
                      {/* Body */}
                      <div className="card-body">
                        <h5 className="card-title fw-bold">{user.name}</h5>
                        <p className="card-text small text-muted mb-2">
                          <i className="bi bi-geo-alt me-1"></i>
                          {user.location}
                        </p>
                        {/* Interests */}
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {user.interests.slice(0, 5).map(
                            (
                              interest,
                              idx // Limit interests displayed initially
                            ) => (
                              <span
                                key={`${user.uid}-like-interest-${idx}`}
                                className="badge bg-light text-dark"
                              >
                                {interest}
                              </span>
                            )
                          )}
                          {user.interests.length > 5 && (
                            <span
                              key={`${user.uid}-like-interest-more`}
                              className="badge bg-light text-dark"
                            >
                              +{user.interests.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                      {/* Footer */}
                      <div className="card-footer bg-white border-top-0 d-flex justify-content-between">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => removeFromLiked(user.uid)} // Use UID
                        >
                          <i className="bi bi-x-lg me-1"></i>
                          <span className="d-none d-sm-inline">Remove</span>
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => startChat(user)} // Use the full user object
                        >
                          <i className="bi bi-chat-dots me-1"></i>
                          <span className="d-none d-sm-inline">Message</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "stars" && (
        <div className="row">
          <div className="col-12">
            {/* Header */}
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h3 className="m-0">
                <i className="bi bi-star-fill text-warning me-2"></i>Starred
                Profiles
              </h3>
              {starredUsers.length > 0 && (
                <span className="badge bg-warning rounded-pill fs-6">
                  {starredUsers.length}
                </span>
              )}
            </div>
            {/* Content */}
            {starredUsers.length === 0 ? (
              <div className="alert alert-info shadow-sm">
                <i className="bi bi-info-circle me-2"></i>
                You haven't starred anyone yet. Star profiles to revisit them
                later!
              </div>
            ) : (
              <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3 g-md-4">
                {/* Map over starredUsers */}
                {starredUsers.map((user) => (
                  <div className="col" key={`starred-${user.uid}`}>
                    {" "}
                    {/* Unique key */}
                    <div
                      className="card h-100 shadow-sm"
                      style={styles.hoverShadow}
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                    >
                      {/* Image */}
                      <div className="position-relative">
                        <img
                          src={getProfileImage(user.imageUrl)} // Use imageUrl
                          className="card-img-top"
                          alt={user.name}
                          style={styles.profileImage}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = defaultProfileImage;
                          }}
                        />
                        <span
                          className="badge bg-light text-dark"
                          style={styles.cardBadge}
                        >
                          {user.age}
                        </span>
                      </div>
                      {/* Body */}
                      <div className="card-body">
                        <h5 className="card-title fw-bold">{user.name}</h5>
                        <p className="card-text small text-muted mb-2">
                          <i className="bi bi-geo-alt me-1"></i>
                          {user.location}
                        </p>
                        {/* Interests */}
                        <div className="d-flex flex-wrap gap-1 mt-2">
                          {user.interests.slice(0, 5).map((interest, idx) => (
                            <span
                              key={`${user.uid}-star-interest-${idx}`}
                              className="badge bg-light text-dark"
                            >
                              {interest}
                            </span>
                          ))}
                          {user.interests.length > 5 && (
                            <span
                              key={`${user.uid}-star-interest-more`}
                              className="badge bg-light text-dark"
                            >
                              +{user.interests.length - 5} more
                            </span>
                          )}
                        </div>
                      </div>
                      {/* Footer */}
                      <div className="card-footer bg-white border-top-0 d-flex justify-content-between">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => removeFromStarred(user.uid)} // Use UID
                        >
                          <i className="bi bi-x-lg me-1"></i>
                          <span className="d-none d-sm-inline">Remove</span>
                        </button>
                        <button
                          className="btn btn-success btn-sm" // Changed to success color
                          onClick={() => moveToLiked(user)} // Use the move function
                        >
                          <i className="bi bi-heart me-1"></i>
                          <span className="d-none d-sm-inline">Like</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Matches;
