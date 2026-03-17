import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getDatabase, ref, set, get, remove } from "firebase/database";
import { auth } from "../services/firebaseConfig";


const MATCH_TIMEOUT = 30000; // 30 seconds

const Home = () => {
  const [matchFound, setMatchFound] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [lookingFor, setLookingFor] = useState<string | null>(null);
  const navigate = useNavigate();
  const db = getDatabase();

  useEffect(() => {
    const fetchUserData = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser) return;

      setUserId(currentUser.uid);

      // Fetch user's gender and preference
      const userRef = ref(db, `users/${currentUser.uid}`);
      const userSnap = await get(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.val();
        setUserName(userData.name); // Get user name
        setGender(userData.gender);
        setLookingFor(userData.lookingFor);
      }
    };

    fetchUserData();
  }, [db]);

  useEffect(() => {
    if (!userId || !userName || !gender || !lookingFor) return;

    let timer: NodeJS.Timeout;

    const matchUser = async () => {
      const usersRef = ref(db, "activeUsers");
      const snapshot = await get(usersRef);
      const users = snapshot.val() || {};

      const availableUsers = Object.entries(users)
        .filter(
          ([id, userData]: [string, any]) =>
            id !== userId && userData.gender === lookingFor
        )
        .map(([id, userData]) => ({ id, name: userData.name }));

      if (availableUsers.length > 0) {
        const matchedUser = availableUsers[0];

        set(ref(db, `matches/${userId}`), matchedUser);
        set(ref(db, `matches/${matchedUser.id}`), {
          id: userId,
          name: userName,
        });

        setMatchFound(true);
        remove(ref(db, `activeUsers/${matchedUser.id}`));
        remove(ref(db, `activeUsers/${userId}`));

        navigate(`/chat/${userName}-${matchedUser.name}`);
      } else {
        // Add user to active list
        set(ref(db, `activeUsers/${userId}`), { gender, name: userName });

        // Timeout if no match
        timer = setTimeout(() => {
          remove(ref(db, `activeUsers/${userId}`));
          navigate("/"); // Return home
        }, MATCH_TIMEOUT);
      }
    };

    matchUser();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [userId, userName, gender, lookingFor, db, navigate]);

  return (
    <div className="d-flex flex-column align-items-center justify-content-center min-vh-100">
      {matchFound ? (
        <h2>🎉 Matched! Redirecting to chat...</h2>
      ) : (
        <h2>Searching for a match...</h2>
      )}
      <Link to="/matches" className="btn btn-primary mt-3">
        Find Matches
      </Link>
    </div>
  );
};

export default Home;
