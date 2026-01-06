// Quick script to create a sample course for testing
// Run this in browser console when on the teacher dashboard

import { db } from "../firebase";
import { collection, addDoc } from "firebase/firestore";

const createSampleCourse = async () => {
  try {
    const courseData = {
      title: "Introduction to Computer Science",
      description: "A comprehensive course covering the fundamentals of computer science, programming concepts, and problem-solving techniques.",
      teacherId: "4E51eLOFQIBTCNDKMk3M", // Your teacher ID
      studentIds: [], // No students initially
      createdAt: new Date()
    };
    
    const docRef = await addDoc(collection(db, "courses"), courseData);
    console.log("Sample course created with ID:", docRef.id);
    
    // Reload the page to see the course
    window.location.reload();
  } catch (error) {
    console.error("Error creating sample course:", error);
  }
};

// Run this function
createSampleCourse();
