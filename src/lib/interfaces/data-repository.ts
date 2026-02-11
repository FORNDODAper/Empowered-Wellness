/**
 * Data Repository Interface
 * 
 * Abstraction layer for data persistence. Default implementation uses Firebase Firestore.
 * Alternative implementations can use MongoDB, PostgreSQL, MySQL, or any other database.
 * 
 * To swap implementations:
 * 1. Create a class implementing IDataRepository
 * 2. Update the export in src/lib/providers/firebase-repository.ts
 * 
 * @example MongoDB Implementation
 * ```typescript
 * import type { IDataRepository } from '../interfaces/data-repository';
 * import { MongoClient } from 'mongodb';
 * 
 * export class MongoRepository implements IDataRepository {
 *   private client: MongoClient;
 *   
 *   async setCollectionData(parentCollection, documentId, subCollection, data) {
 *     const db = this.client.db();
 *     await db.collection(`${parentCollection}_${subCollection}`)
 *       .updateOne({ documentId }, { $set: { values: data } }, { upsert: true });
 *   }
 *   
 *   async getCollectionData<T>(parentCollection, documentId, subCollection) {
 *     const db = this.client.db();
 *     const doc = await db.collection(`${parentCollection}_${subCollection}`)
 *       .findOne({ documentId });
 *     return doc?.values ?? null;
 *   }
 * }
 * ```
 */

export interface IDataRepository {
  /**
   * Save data to a collection for a specific user/document
   * @param parentCollection - The top-level collection (e.g., 'users')
   * @param documentId - The document ID (e.g., user ID)
   * @param subCollection - The sub-collection name (e.g., 'weightData')
   * @param data - The data to save
   */
  setCollectionData(
    parentCollection: string,
    documentId: string,
    subCollection: string,
    data: unknown
  ): Promise<void>;

  /**
   * Retrieve data from a collection for a specific user/document
   * @param parentCollection - The top-level collection (e.g., 'users')
   * @param documentId - The document ID (e.g., user ID)
   * @param subCollection - The sub-collection name
   * @returns The data array, or null if not found
   */
  getCollectionData<T>(
    parentCollection: string,
    documentId: string,
    subCollection: string
  ): Promise<T[] | null>;

  /**
   * Delete data from a collection for a specific user/document
   * @param parentCollection - The top-level collection (e.g., 'users')
   * @param documentId - The document ID (e.g., user ID)
   * @param subCollection - The sub-collection name
   */
  deleteCollectionData(
    parentCollection: string,
    documentId: string,
    subCollection: string
  ): Promise<void>;
}
