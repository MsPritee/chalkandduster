/**
 * Firebase Error Handling Utilities
 * Provides consistent error handling and safe data conversion for Firebase operations
 */

export interface SafeTimestampConversion {
  toDate?(): Date;
}

/**
 * Safely converts Firebase timestamp to Date
 * @param timestamp - Firebase timestamp object
 * @param fallback - Fallback date if timestamp is invalid
 * @returns Date object
 */
export function safeTimestampToDate(
  timestamp: SafeTimestampConversion | any, 
  fallback: Date = new Date()
): Date {
  if (!timestamp) {
    return fallback;
  }
  
  if (typeof timestamp.toDate === 'function') {
    try {
      return timestamp.toDate();
    } catch (error) {
      console.warn('Failed to convert timestamp to Date:', error);
      return fallback;
    }
  }
  
  if (timestamp instanceof Date) {
    return timestamp;
  }
  
  if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    return new Date(timestamp);
  }
  
  return fallback;
}

/**
 * Safely converts Firebase timestamp to Date or null
 * @param timestamp - Firebase timestamp object
 * @returns Date object or null
 */
export function safeTimestampToDateOrNull(
  timestamp: SafeTimestampConversion | any
): Date | null {
  if (!timestamp) {
    return null;
  }
  
  if (typeof timestamp.toDate === 'function') {
    try {
      return timestamp.toDate();
    } catch (error) {
      console.warn('Failed to convert timestamp to Date:', error);
      return null;
    }
  }
  
  if (timestamp instanceof Date) {
    return timestamp;
  }
  
  if (typeof timestamp === 'string' || typeof timestamp === 'number') {
    return new Date(timestamp);
  }
  
  return null;
}

/**
 * Handles Firebase errors consistently
 * @param error - Error object from Firebase
 * @param context - Context where error occurred
 * @returns User-friendly error message
 */
export function handleFirebaseError(error: any, context: string): string {
  console.error(`Firebase error in ${context}:`, error);
  
  // Handle specific Firebase error codes
  if (error.code) {
    switch (error.code) {
      case 'unavailable':
        return 'Service temporarily unavailable. Please try again.';
      case 'permission-denied':
        return 'You do not have permission to perform this action.';
      case 'not-found':
        return 'The requested data was not found.';
      case 'already-exists':
        return 'This item already exists.';
      case 'resource-exhausted':
        return 'Quota exceeded. Please try again later.';
      case 'failed-precondition':
        return 'Operation not allowed in current state.';
      case 'aborted':
        return 'Operation was cancelled.';
      case 'out-of-range':
        return 'The requested data is out of range.';
      case 'unimplemented':
        return 'This operation is not implemented.';
      case 'internal':
        return 'Internal server error. Please try again.';
      case 'data-loss':
        return 'Data loss occurred. Please contact support.';
      case 'unauthenticated':
        return 'You are not authenticated. Please log in again.';
      default:
        return `Firebase error: ${error.message || 'Unknown error occurred'}`;
    }
  }
  
  // Handle network errors
  if (error.message) {
    if (error.message.includes('network')) {
      return 'Network error. Please check your connection.';
    }
    if (error.message.includes('timeout')) {
      return 'Request timed out. Please try again.';
    }
  }
  
  return `An error occurred: ${error.message || 'Unknown error'}`;
}

/**
 * Checks if Firebase is properly initialized
 * @returns boolean indicating if Firebase is available
 */
export function isFirebaseAvailable(): boolean {
  try {
    // Check if Firebase app is initialized
    const firebase = require('firebase/app');
    return !!firebase.apps?.length;
  } catch (error) {
    console.error('Firebase not available:', error);
    return false;
  }
}
