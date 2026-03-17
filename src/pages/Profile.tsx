import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { auth, db } from "../services/firebaseConfig";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import Modal from "react-bootstrap/Modal";
import Button from "react-bootstrap/Button";

const Profile = () => {
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [activeTab, setActiveTab] = useState("about");
  const [updatedData, setUpdatedData] = useState<any>({});
  const [showPhotosModal, setShowPhotosModal] = useState(false); // State for photo modal
  const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null); // State for selected photo

  const interestOptions = [
    "Travel",
    "Music",
    "Cooking",
    "Fitness",
    "Reading",
    "Photography",
    "Art",
    "Hiking",
    "Movies",
    "Gaming",
    "Dancing",
    "Yoga",
    "Wine",
    "Coffee",
    "Pets",
    "Technology",
    "Sports",
    "Fashion",
    "Food",
    "Outdoors",
  ];

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const user = auth.currentUser;
        if (!user) {
          setError("No authenticated user found.");
          setLoading(false);
          return;
        }

        const userRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const data = userSnap.data();
          const processedData = {
            ...data,
            interests: data.interests || [],
            photos: data.photos || [
              "https://randomuser.me/api/portraits/women/32.jpg",
            ],
            lookingFor: data.lookingFor || "Not specified",
            relationshipStatus: data.relationshipStatus || "Single",
            height: data.height || "",
            education: data.education || "",
            occupation: data.occupation || "",
            datePreferences: data.datePreferences || "",
          };

          setUserData(processedData);
          setUpdatedData(processedData);
        } else {
          setError("User data not found in Firestore.");
        }
      } catch (err) {
        console.error("Error fetching user data:", err);
        setError("Failed to fetch user data.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setUpdatedData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleInterestToggle = (interest: string) => {
    setUpdatedData((prev: any) => {
      const currentInterests = prev.interests || [];
      if (currentInterests.includes(interest)) {
        return {
          ...prev,
          interests: currentInterests.filter((i: string) => i !== interest),
        };
      } else {
        return {
          ...prev,
          interests: [...currentInterests, interest],
        };
      }
    });
  };

  const handleSave = async () => {
    if (!auth.currentUser) return;

    try {
      const userRef = doc(db, "users", auth.currentUser.uid);
      await updateDoc(userRef, updatedData);
      setUserData(updatedData);
      setEditMode(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      setError("Failed to update profile.");
    }
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedPhoto(e.target.files[0]);
    }
  };

  const handlePhotoUpload = async () => {
    if (!selectedPhoto || !auth.currentUser) return;

    try {
      // Upload the photo to Firebase Storage or your backend
      // For now, we'll just update the local state
      const newPhotoUrl = URL.createObjectURL(selectedPhoto);
      const updatedPhotos = [newPhotoUrl, ...(userData.photos || [])];
      setUserData({ ...userData, photos: updatedPhotos });
      setUpdatedData({ ...updatedData, photos: updatedPhotos });

      // Close the modal
      setShowPhotosModal(false);
    } catch (error) {
      console.error("Error uploading photo:", error);
      setError("Failed to upload photo.");
    }
  };

  if (loading)
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ height: "100vh" }}
      >
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );

  if (error)
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger">
          <i className="ri-error-warning-line me-2"></i>
          {error}
        </div>
        <Link to="/homepage" className="btn btn-primary">
          Back to Home
        </Link>
      </div>
    );

  return (
    <div className="min-vh-100" style={{ background: "#f8f9fa" }}>
      {/* Header */}
      <div
        className="py-4 position-relative"
        style={{
          background: "linear-gradient(to right, #ff758c, #ff7eb3)",
          marginBottom: "60px",
        }}
      >
        <div className="container">
          <div className="d-flex justify-content-between align-items-center">
            <h2 className="m-0 text-white fw-bold">My Profile</h2>
            <div style={{ width: "24px" }}></div>
          </div>
        </div>

        {/* Profile Photo */}
        <div
          className="position-absolute"
          style={{
            bottom: "-50px",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          <div className="position-relative">
            <img
              src={
                userData?.photos?.[0] ||
                "https://randomuser.me/api/portraits/women/32.jpg"
              }
              className="rounded-circle border border-4 border-white"
              style={{ width: "100px", height: "100px", objectFit: "cover" }}
              alt="Profile"
            />
            {!editMode ? (
              <button
                className="btn btn-primary rounded-circle position-absolute"
                style={{
                  bottom: "0",
                  right: "0",
                  width: "32px",
                  height: "32px",
                  padding: "0",
                }}
                onClick={() => setShowPhotosModal(true)}
              >
                <i className="ri-camera-line"></i>
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {/* Photo Upload Modal */}
      <Modal show={showPhotosModal} onHide={() => setShowPhotosModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Upload Profile Photo</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="form-control"
          />
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowPhotosModal(false)}>
            Close
          </Button>
          <Button variant="primary" onClick={handlePhotoUpload}>
            Upload
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Main Content */}
      <div className="container mt-5 pb-5">
        <div className="row justify-content-center">
          <div className="col-12 col-md-8">
            <div className="text-center mb-4">
              <h3 className="fw-bold">{userData?.name || "Your Name"}</h3>
              <p className="text-muted">
                <i className="ri-map-pin-2-line me-1"></i>
                {userData?.location || "Your Location"}
              </p>
            </div>

            {!editMode ? (
              <div className="d-grid gap-2 mb-4">
                <button
                  className="btn w-100 py-3 rounded-4 shadow-sm"
                  style={{
                    background: "linear-gradient(to right, #ff758c, #ff7eb3)",
                    color: "white",
                    border: "none",
                  }}
                  onClick={() => setEditMode(true)}
                >
                  <i className="ri-edit-2-line me-2"></i>
                  Edit Profile
                </button>
              </div>
            ) : null}

            {/* Tab Navigation */}
            <ul className="nav nav-pills nav-fill mb-4">
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    activeTab === "about" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("about")}
                  style={
                    activeTab === "about"
                      ? {
                          background:
                            "linear-gradient(to right, #ff758c, #ff7eb3)",
                        }
                      : {}
                  }
                >
                  <i className="ri-user-3-line me-1"></i>
                  About
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    activeTab === "interests" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("interests")}
                  style={
                    activeTab === "interests"
                      ? {
                          background:
                            "linear-gradient(to right, #ff758c, #ff7eb3)",
                        }
                      : {}
                  }
                >
                  <i className="ri-heart-3-line me-1"></i>
                  Interests
                </button>
              </li>
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    activeTab === "preferences" ? "active" : ""
                  }`}
                  onClick={() => setActiveTab("preferences")}
                  style={
                    activeTab === "preferences"
                      ? {
                          background:
                            "linear-gradient(to right, #ff758c, #ff7eb3)",
                        }
                      : {}
                  }
                >
                  <i className="ri-settings-3-line me-1"></i>
                  Preferences
                </button>
              </li>
            </ul>

            {/* About Tab */}
            {activeTab === "about" && (
              <div className="card border-0 shadow-sm rounded-4 p-4">
                {editMode ? (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Name</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="name"
                        value={updatedData.name || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Age</label>
                      <input
                        type="number"
                        className="form-control rounded-4"
                        name="age"
                        value={updatedData.age || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Bio</label>
                      <textarea
                        className="form-control rounded-4"
                        name="bio"
                        rows={3}
                        value={updatedData.bio || ""}
                        onChange={handleInputChange}
                        placeholder="Tell potential matches about yourself..."
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Location</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="location"
                        value={updatedData.location || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Occupation</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="occupation"
                        value={updatedData.occupation || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Education</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="education"
                        value={updatedData.education || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Height (cm)</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="height"
                        value={updatedData.height || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Relationship Status</label>
                      <select
                        className="form-select rounded-4"
                        name="relationshipStatus"
                        value={updatedData.relationshipStatus || ""}
                        onChange={handleInputChange}
                      >
                        <option value="Single">Single</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                        <option value="It's complicated">
                          It's complicated
                        </option>
                      </select>
                    </div>
                  </>
                ) : (
                  <>
                    <h5 className="mb-3 fw-bold">About Me</h5>
                    <p>
                      {userData?.bio ||
                        "No bio available. Click Edit Profile to add your bio."}
                    </p>

                    <div className="mt-4">
                      <div className="row mb-2">
                        <div className="col-4 text-muted">Age:</div>
                        <div className="col-8">
                          {userData?.age || "Not specified"}
                        </div>
                      </div>
                      <div className="row mb-2">
                        <div className="col-4 text-muted">Occupation:</div>
                        <div className="col-8">
                          {userData?.occupation || "Not specified"}
                        </div>
                      </div>
                      <div className="row mb-2">
                        <div className="col-4 text-muted">Education:</div>
                        <div className="col-8">
                          {userData?.education || "Not specified"}
                        </div>
                      </div>
                      <div className="row mb-2">
                        <div className="col-4 text-muted">Height:</div>
                        <div className="col-8">
                          {userData?.height
                            ? `${userData.height} cm`
                            : "Not specified"}
                        </div>
                      </div>
                      <div className="row mb-2">
                        <div className="col-4 text-muted">Status:</div>
                        <div className="col-8">
                          {userData?.relationshipStatus || "Not specified"}
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Interests Tab */}
            {activeTab === "interests" && (
              <div className="card border-0 shadow-sm rounded-4 p-4">
                <h5 className="fw-bold mb-3">Select Your Interests</h5>
                <div className="d-flex flex-wrap gap-2">
                  {interestOptions.map((interest) => (
                    <button
                      key={interest}
                      className={`btn rounded-pill px-3 ${
                        updatedData.interests?.includes(interest)
                          ? "btn-primary"
                          : "btn-outline-secondary"
                      }`}
                      onClick={() => handleInterestToggle(interest)}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Preferences Tab */}
            {activeTab === "preferences" && (
              <div className="card border-0 shadow-sm rounded-4 p-4">
                {editMode ? (
                  <>
                    <div className="mb-3">
                      <label className="form-label">Looking For</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="lookingFor"
                        value={updatedData.lookingFor || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Relationship Status</label>
                      <input
                        type="text"
                        className="form-control rounded-4"
                        name="relationshipStatus"
                        value={updatedData.relationshipStatus || ""}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label">Date Preferences</label>
                      <textarea
                        className="form-control rounded-4"
                        name="datePreferences"
                        rows={3}
                        value={updatedData.datePreferences || ""}
                        onChange={handleInputChange}
                        placeholder="Describe your ideal date..."
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <p>
                      <strong>Looking For:</strong>{" "}
                      {userData?.lookingFor || "Not specified"}
                    </p>
                    <p>
                      <strong>Relationship Status:</strong>{" "}
                      {userData?.relationshipStatus || "Not specified"}
                    </p>
                    <p>
                      <strong>Date Preferences:</strong>{" "}
                      {userData?.datePreferences || "Not specified"}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* Save Button for Interests and Preferences */}
            {editMode &&
              (activeTab === "interests" || activeTab === "preferences") && (
                <div className="d-grid gap-2 mt-3">
                  <button
                    className="btn btn-success rounded-4"
                    onClick={handleSave}
                  >
                    <i className="ri-check-line me-2"></i>
                    Save Changes
                  </button>
                  <button
                    className="btn btn-secondary rounded-4"
                    onClick={() => setEditMode(false)}
                  >
                    <i className="ri-close-line me-2"></i>
                    Cancel
                  </button>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
