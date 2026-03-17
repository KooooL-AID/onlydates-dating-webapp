// src/data/mockUsers.ts
import { v4 as uuidv4 } from "uuid";

// Define the User interface here or import it if defined elsewhere
export interface User {
  skippedUids: never[];
  uid: string;
  name: string;
  age: number;
  gender: string;
  genderPreference: string;
  location: string;
  interests: string[];
  imageUrl: string;
  bio?: string; // optional
  likedUids?: string[]; // if used
  starredUids?: string[]; // if used
  isMock?: boolean;
}

const mockUsers: User[] = [
  {
    uid: uuidv4(),
    name: "Liam Mock", // Added "Mock" for clarity during testing
    gender: "Male",
    genderPreference: "Female",
    location: "NYC",
    age: 26,
    interests: ["Music", "Gaming", "Hiking"],
    imageUrl: "/images/mock-male-1.jpg", // Use appropriate paths or leave empty
    isMock: true,
  },
  {
    uid: uuidv4(),
    name: "Emma Mock",
    gender: "Female",
    genderPreference: "Male",
    location: "LA",
    age: 24,
    interests: ["Music", "Cooking", "Art"],
    imageUrl: "/images/mock-female-1.jpg",
    isMock: true,
  },
  {
    uid: uuidv4(),
    name: "Noah Mock",
    gender: "Male",
    genderPreference: "Female",
    location: "Chicago",
    age: 28,
    interests: ["Travel", "Photography", "Sports"],
    imageUrl: "/images/mock-male-2.jpg",
    isMock: true,
  },
  {
    uid: uuidv4(),
    name: "Olivia Mock",
    gender: "Female",
    genderPreference: "Male",
    location: "SF",
    age: 25,
    interests: ["Reading", "Yoga", "Movies"],
    imageUrl: "/images/mock-female-2.jpg",
    isMock: true,
  },
  // ... add more mock users if needed
];

export default mockUsers;

// Helper function to get the first mock user as a default/demo current user
export const getDemoCurrentUser = (): User => mockUsers[0];