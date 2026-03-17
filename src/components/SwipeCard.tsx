import defaultProfileImage from "../images/default-female.jpg"; // Import default image

interface SwipeCardProps {
  name: string;
  age: number;
  image: string;
  bio: string;
  location: string;
}

const SwipeCard = ({ name, age, image, bio, location }: SwipeCardProps) => {
  // Function to handle image errors and fall back to default
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const target = e.target as HTMLImageElement;
    target.src = defaultProfileImage;
  };

  return (
    <div
      className="card border-0 shadow-lg rounded-4 text-center mx-auto"
      style={{ maxWidth: "100%" }}
    >
      <div className="position-relative">
        <img
          src={image || defaultProfileImage}
          className="card-img-top rounded-4"
          alt={name}
          style={{ height: "350px", objectFit: "cover" }}
          onError={handleImageError}
        />
        <div className="position-absolute bottom-0 start-0 end-0 bg-dark bg-opacity-50 text-white p-2 rounded-bottom-4">
          <h4 className="mb-0">
            {name}, {age}
          </h4>
          <p className="mb-0 small">
            <i className="ri-map-pin-line"></i> {location}
          </p>
        </div>
      </div>
      <div className="card-body">
        <p className="card-text">{bio}</p>
      </div>
    </div>
  );
};

export default SwipeCard;
