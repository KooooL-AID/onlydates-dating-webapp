import { useState, useRef, useEffect } from "react";
import mockUsers from "../data/mockUsers";
import SwipeCard from "./SwipeCard";

interface User {
  id: number;
  name: string;
  age: number;
  gender: string;
  genderPreference: string;
  location: string;
  interests: string[];
  image: string;
}

interface SwipeInterfaceProps {
  currentUser: User;
  onLike: (user: User) => void;
  onStar: (user: User) => void;
  onSkip: (user: User) => void;
}

const SwipeInterface = ({
  currentUser,
  onLike,
  onStar,
  onSkip,
}: SwipeInterfaceProps) => {
  const [potentialMatches, setPotentialMatches] = useState<User[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<
    "none" | "left" | "right" | "up"
  >("none");
  const cardRef = useRef<HTMLDivElement>(null);
  const startXRef = useRef(0);
  const startYRef = useRef(0);

  useEffect(() => {
    // Filter users based on preferences
    const matches = mockUsers.filter(
      (user) =>
        user.id !== currentUser.id &&
        user.gender === currentUser.genderPreference &&
        user.genderPreference === currentUser.gender
    );

    setPotentialMatches(matches);
  }, [currentUser]);

  const handleTouchStart = (e: React.TouchEvent) => {
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    startXRef.current = e.clientX;
    startYRef.current = e.clientY;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!cardRef.current) return;

    const currentX = e.touches[0].clientX;
    const currentY = e.touches[0].clientY;

    const diffX = currentX - startXRef.current;
    const diffY = currentY - startYRef.current;

    cardRef.current.style.transform = `translateX(${diffX}px) translateY(${diffY}px) rotate(${
      diffX * 0.1
    }deg)`;

    if (diffX > 50) {
      setSwipeDirection("right");
    } else if (diffX < -50) {
      setSwipeDirection("left");
    } else if (diffY < -50) {
      setSwipeDirection("up");
    } else {
      setSwipeDirection("none");
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current || e.buttons !== 1) return; // Only process if primary button is pressed

    const currentX = e.clientX;
    const currentY = e.clientY;

    const diffX = currentX - startXRef.current;
    const diffY = currentY - startYRef.current;

    cardRef.current.style.transform = `translateX(${diffX}px) translateY(${diffY}px) rotate(${
      diffX * 0.1
    }deg)`;

    if (diffX > 50) {
      setSwipeDirection("right");
    } else if (diffX < -50) {
      setSwipeDirection("left");
    } else if (diffY < -50) {
      setSwipeDirection("up");
    } else {
      setSwipeDirection("none");
    }
  };

  const resetCardPosition = () => {
    if (cardRef.current) {
      cardRef.current.style.transition = "transform 0.5s ease";
      cardRef.current.style.transform = "translateX(0) translateY(0) rotate(0)";
      setTimeout(() => {
        if (cardRef.current) {
          cardRef.current.style.transition = "";
        }
      }, 500);
    }
  };

  const completeSwipe = (direction: "left" | "right" | "up") => {
    if (!cardRef.current || currentIndex >= potentialMatches.length) return;

    const currentMatch = potentialMatches[currentIndex];

    cardRef.current.style.transition = "transform 0.5s ease";

    if (direction === "right") {
      cardRef.current.style.transform = "translateX(1000px) rotate(30deg)";
      onLike(currentMatch);
    } else if (direction === "left") {
      cardRef.current.style.transform = "translateX(-1000px) rotate(-30deg)";
      onSkip(currentMatch);
    } else if (direction === "up") {
      cardRef.current.style.transform = "translateY(-1000px)";
      onStar(currentMatch);
    }

    setTimeout(() => {
      setCurrentIndex(currentIndex + 1);
      if (cardRef.current) {
        cardRef.current.style.transition = "";
        cardRef.current.style.transform =
          "translateX(0) translateY(0) rotate(0)";
      }
      setSwipeDirection("none");
    }, 500);
  };

  const handleTouchEnd = () => {
    if (swipeDirection !== "none") {
      completeSwipe(swipeDirection);
    } else {
      resetCardPosition();
    }
  };

  const handleMouseUp = () => {
    if (swipeDirection !== "none") {
      completeSwipe(swipeDirection);
    } else {
      resetCardPosition();
    }
  };

  const handleButtonAction = (action: "like" | "star" | "skip") => {
    if (currentIndex >= potentialMatches.length) return;

    const currentMatch = potentialMatches[currentIndex];

    if (action === "like") {
      onLike(currentMatch);
      completeSwipe("right");
    } else if (action === "star") {
      onStar(currentMatch);
      completeSwipe("up");
    } else {
      onSkip(currentMatch);
      completeSwipe("left");
    }
  };

  return (
    <div className="swipe-interface">
      {potentialMatches.length > 0 && currentIndex < potentialMatches.length ? (
        <div className="position-relative">
          <div
            ref={cardRef}
            className="swipe-card-container"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={resetCardPosition}
          >
            <SwipeCard
              name={potentialMatches[currentIndex].name}
              age={potentialMatches[currentIndex].age}
              image={potentialMatches[currentIndex].image}
              bio={potentialMatches[currentIndex].interests.join(", ")}
              location={potentialMatches[currentIndex].location}
            />
          </div>

          <div className="swipe-actions d-flex justify-content-center gap-4 mt-4">
            <button
              className="btn btn-light rounded-circle shadow-sm"
              style={{ width: "60px", height: "60px" }}
              onClick={() => handleButtonAction("skip")}
            >
              <i className="ri-close-line fs-3 text-danger"></i>
            </button>

            <button
              className="btn btn-warning rounded-circle shadow-sm"
              style={{ width: "60px", height: "60px" }}
              onClick={() => handleButtonAction("star")}
            >
              <i className="ri-star-fill fs-3 text-white"></i>
            </button>

            <button
              className="btn btn-danger rounded-circle shadow-sm"
              style={{ width: "60px", height: "60px" }}
              onClick={() => handleButtonAction("like")}
            >
              <i className="ri-heart-3-fill fs-3 text-white"></i>
            </button>
          </div>
        </div>
      ) : (
        <div className="text-center p-5">
          <h3>No more profiles to show</h3>
          <p>Check back later for more matches!</p>
        </div>
      )}
    </div>
  );
};

export default SwipeInterface;
