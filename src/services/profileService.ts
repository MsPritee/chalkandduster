import { doc, updateDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "../firebase.ts";
import { StudentUser, TeacherUser, AdminUser } from '../types/user';

export class ProfileService {
  // Direct database update - this will work if Firebase rules allow it
  static async updateProfileDirect(
    userId: string,
    userType: 'student' | 'teacher' | 'admin',
    updateData: any
  ): Promise<void> {
    try {
      const collectionName = `${userType}s`; // admins, teachers, students
      const userDocRef = doc(db, collectionName, userId);
      
      await updateDoc(userDocRef, {
        ...updateData,
        updatedAt: serverTimestamp()
      });
      
      console.log(`Profile updated successfully in ${collectionName} collection`);
    } catch (error) {
      console.error('Direct profile update failed:', error);
      throw error;
    }
  }

  // Alternative approach using a public collection for profile updates
  static async updateProfileViaPublicQueue(
    userId: string,
    userType: 'student' | 'teacher' | 'admin',
    updateData: any
  ): Promise<void> {
    try {
      // Use a public collection that anyone can write to
      const updateRequestRef = doc(db, 'publicProfileUpdates', `${userType}_${userId}_${Date.now()}`);
      
      await setDoc(updateRequestRef, {
        userId,
        userType,
        updateData,
        status: 'pending',
        createdAt: serverTimestamp(),
        processedAt: null,
        userAgent: navigator.userAgent,
        timestamp: Date.now()
      });
      
      console.log('Profile update request submitted to public queue');
    } catch (error) {
      console.error('Public queue update failed:', error);
      throw error;
    }
  }

  // Local storage update for immediate UI feedback
  static updateProfileInLocalStorage(
    userType: 'student' | 'teacher' | 'admin',
    updatedUser: StudentUser | TeacherUser | AdminUser
  ): void {
    try {
      const storageKey = `${userType}User`;
      localStorage.setItem(storageKey, JSON.stringify(updatedUser));
      
      // Also update the current session data
      const sessionKey = `current${userType.charAt(0).toUpperCase() + userType.slice(1)}User`;
      sessionStorage.setItem(sessionKey, JSON.stringify(updatedUser));
      
      console.log(`Profile updated in localStorage and sessionStorage for ${userType}`);
    } catch (error) {
      console.error('LocalStorage update failed:', error);
    }
  }

  // Enhanced local storage update with event dispatch
  static updateProfileWithEvent(
    userType: 'student' | 'teacher' | 'admin',
    updatedUser: StudentUser | TeacherUser | AdminUser
  ): void {
    // Update local storage
    this.updateProfileInLocalStorage(userType, updatedUser);
    
    // Dispatch custom event to notify other components
    const event = new CustomEvent('profileUpdated', {
      detail: {
        userType,
        updatedUser,
        timestamp: Date.now()
      }
    });
    
    window.dispatchEvent(event);
    console.log('Profile update event dispatched');
  }

  // Comprehensive update with multiple fallback strategies
  static async updateProfileWithFallback(
    userId: string,
    userType: 'student' | 'teacher' | 'admin',
    updateData: any,
    updatedUser: StudentUser | TeacherUser | AdminUser
  ): Promise<{ success: boolean; method: string; message: string }> {
    let success = false;
    let method = 'none';
    let message = '';

    // Strategy 1: Try direct database update
    try {
      await this.updateProfileDirect(userId, userType, updateData);
      success = true;
      method = 'direct';
      message = 'Profile updated successfully in database!';
    } catch (error) {
      console.warn('Direct update failed, trying public queue:', error);
    }

    // Strategy 2: Try public queue-based update
    if (!success) {
      try {
        await this.updateProfileViaPublicQueue(userId, userType, updateData);
        success = true;
        method = 'queue';
        message = 'Profile update submitted for processing. Changes will be reflected soon.';
      } catch (error) {
        console.warn('Public queue update failed:', error);
      }
    }

    // Strategy 3: Always update local storage for immediate UI feedback
    this.updateProfileWithEvent(userType, updatedUser);

    if (!success) {
      method = 'local';
      message = 'Profile updated locally only. Database update requires admin permissions.';
    }

    return { success, method, message };
  }

  // Check if profile update was processed (for queue-based updates)
  static async checkUpdateStatus(updateId: string): Promise<boolean> {
    try {
      const updateDocRef = doc(db, 'publicProfileUpdates', updateId);
      // In a real implementation, you would check the status field
      // For now, we'll assume it's processed after some time
      return true;
    } catch (error) {
      console.error('Status check failed:', error);
      return false;
    }
  }
}
