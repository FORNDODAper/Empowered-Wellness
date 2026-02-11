/**
 * Firestore Data Access Layer
 * 
 * This file provides backward-compatible exports that use the new
 * dependency injection architecture internally.
 * 
 * For new code, prefer importing directly from:
 * import { dataRepository } from '@/lib/providers/firebase-repository';
 * 
 * To swap the database provider (e.g., to MongoDB or PostgreSQL):
 * @see src/lib/providers/firebase-repository.ts
 */

import { dataRepository } from '../providers/firebase-repository';

/**
 * Saves data for a specific user to a specific collection.
 * This will overwrite any existing data in the collection.
 * @param parentCollection - The top-level collection (e.g., 'users').
 * @param documentId - The user's ID (or document ID).
 * @param subCollection - The name of the sub-collection to save data to (e.g., 'weightData').
 * @param data - The data to save.
 */
export async function setCollectionData(
  parentCollection: string,
  documentId: string,
  subCollection: string,
  data: unknown
): Promise<void> {
  return dataRepository.setCollectionData(parentCollection, documentId, subCollection, data);
}

/**
 * Retrieves data for a specific user from a specific collection.
 * @param parentCollection - The top-level collection (e.g., 'users').
 * @param documentId - The user's ID (or document ID).
 * @param subCollection - The name of the sub-collection to retrieve data from.
 * @returns The data from the collection, or null if it doesn't exist.
 */
export async function getCollectionData<T>(
  parentCollection: string,
  documentId: string,
  subCollection: string
): Promise<T[] | null> {
  return dataRepository.getCollectionData<T>(parentCollection, documentId, subCollection);
}

/**
 * Deletes data for a specific user from a specific collection.
 * @param parentCollection - The top-level collection (e.g., 'users').
 * @param documentId - The user's ID (or document ID).
 * @param subCollection - The name of the sub-collection to delete data from.
 */
export async function deleteCollectionData(
  parentCollection: string,
  documentId: string,
  subCollection: string
): Promise<void> {
  return dataRepository.deleteCollectionData(parentCollection, documentId, subCollection);
}
