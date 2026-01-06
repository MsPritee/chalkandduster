/**
 * Firebase Connection Test Utility
 * Tests basic Firebase connectivity and permissions
 */

import { db } from '../firebase';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { isFirebaseAvailable } from './firebaseErrorHandling';

/**
 * Tests basic Firebase connectivity
 * @returns Promise<boolean> - true if connection is successful
 */
export async function testFirebaseConnection(): Promise<boolean> {
  try {
    if (!isFirebaseAvailable()) {
      console.error('Firebase is not available');
      return false;
    }

    // Try to read a small amount of data from a common collection
    const testQuery = query(collection(db, 'users'), limit(1));
    await getDocs(testQuery);
    
    console.log('✅ Firebase connection test passed');
    return true;
  } catch (error) {
    console.error('❌ Firebase connection test failed:', error);
    return false;
  }
}

/**
 * Tests Firebase read permissions for different collections
 * @returns Promise<{success: boolean, results: Record<string, boolean>}>
 */
export async function testFirebasePermissions(): Promise<{success: boolean, results: Record<string, boolean>}> {
  const collections = ['users', 'courses', 'exams', 'departments', 'batches'];
  const results: Record<string, boolean> = {};
  
  try {
    for (const collectionName of collections) {
      try {
        const testQuery = query(collection(db, collectionName), limit(1));
        await getDocs(testQuery);
        results[collectionName] = true;
        console.log(`✅ ${collectionName} collection accessible`);
      } catch (error) {
        results[collectionName] = false;
        console.warn(`❌ ${collectionName} collection not accessible:`, error);
      }
    }
    
    const allAccessible = Object.values(results).every(Boolean);
    console.log(`Firebase permissions test ${allAccessible ? 'passed' : 'failed'}`);
    
    return { success: allAccessible, results };
  } catch (error) {
    console.error('Firebase permissions test failed:', error);
    return { success: false, results };
  }
}

/**
 * Runs all Firebase tests and returns a summary
 * @returns Promise<{connection: boolean, permissions: {success: boolean, results: Record<string, boolean>}}>
 */
export async function runAllFirebaseTests(): Promise<{
  connection: boolean;
  permissions: {success: boolean, results: Record<string, boolean>}
}> {
  console.log('🔍 Running Firebase diagnostics...');
  
  const connection = await testFirebaseConnection();
  const permissions = await testFirebasePermissions();
  
  const summary = {
    connection,
    permissions
  };
  
  console.log('📊 Firebase Test Summary:', summary);
  
  if (connection && permissions.success) {
    console.log('🎉 All Firebase tests passed!');
  } else {
    console.warn('⚠️ Some Firebase tests failed. Check configuration.');
  }
  
  return summary;
}
