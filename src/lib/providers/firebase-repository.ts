/**
 * Firebase Firestore Implementation of IDataRepository
 * 
 * This is the DEFAULT implementation using Firebase Firestore.
 * 
 * To use a different database (MongoDB, PostgreSQL, MySQL):
 * 1. Create a new class implementing IDataRepository
 * 2. Change the export at the bottom of this file to use your implementation
 * 
 * @see src/lib/interfaces/data-repository.ts for the interface definition
 */

import type { IDataRepository } from '../interfaces/data-repository';
import { doc, getDoc, setDoc, deleteDoc, getFirestore } from 'firebase/firestore';
import { app } from '../firebase/client';

const db = getFirestore(app);

export class FirebaseRepository implements IDataRepository {
  async setCollectionData(
    parentCollection: string,
    documentId: string,
    subCollection: string,
    data: unknown
  ): Promise<void> {
    try {
      const docRef = doc(db, parentCollection, documentId, subCollection, 'data');
      await setDoc(docRef, { values: data });
    } catch (error) {
      console.error('Error writing document: ', error);
      throw new Error('Failed to save data to Firestore.');
    }
  }

  async getCollectionData<T>(
    parentCollection: string,
    documentId: string,
    subCollection: string
  ): Promise<T[] | null> {
    try {
      const docRef = doc(db, parentCollection, documentId, subCollection, 'data');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const values = docSnap.data()?.values;
        return Array.isArray(values) ? (values as T[]) : null;
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error reading document: ', error);
      throw new Error('Failed to retrieve data from Firestore.');
    }
  }
  async deleteCollectionData(
    parentCollection: string,
    documentId: string,
    subCollection: string
  ): Promise<void> {
    try {
      const docRef = doc(db, parentCollection, documentId, subCollection, 'data');
      await deleteDoc(docRef);
    } catch (error) {
      console.error('Error deleting document: ', error);
      throw new Error('Failed to delete data from Firestore.');
    }
  }
}

/**
 * Default data repository instance
 * 
 * To swap implementations, replace FirebaseRepository with your custom class:
 * @example
 * import { MongoRepository } from './mongodb-repository';
 * export const dataRepository: IDataRepository = new MongoRepository();
 */
export const dataRepository: IDataRepository = new FirebaseRepository();
