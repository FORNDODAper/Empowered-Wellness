/**
 * Firebase Authentication Implementation of IAuthProvider
 *
 * This is the DEFAULT implementation using Firebase Auth.
 *
 * To use a different auth provider (Auth0, Supabase, custom JWT):
 * 1. Create a new class implementing IAuthProvider
 * 2. Change the export at the bottom of this file to use your implementation
 *
 * @see src/lib/interfaces/auth-provider.ts for the interface definition
 */

import type { IAuthProvider, IUser } from '../interfaces/auth-provider';
import { auth } from '../firebase/client';
import {
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signInWithEmailAndPassword as firebaseSignIn,
  createUserWithEmailAndPassword as firebaseCreateUser,
  signOut as firebaseSignOut,
  updateProfile as firebaseUpdateProfile,
  deleteUser as firebaseDeleteUser,
  type User as FirebaseUser,
} from 'firebase/auth';

function mapUser(firebaseUser: FirebaseUser | null): IUser | null {
  if (!firebaseUser) return null;
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
  };
}

export class FirebaseAuthProvider implements IAuthProvider {
  getCurrentUser(): IUser | null {
    return mapUser(auth.currentUser);
  }

  onAuthStateChanged(callback: (user: IUser | null) => void): () => void {
    return firebaseOnAuthStateChanged(auth, (firebaseUser) => {
      callback(mapUser(firebaseUser));
    });
  }

  async signInWithEmailAndPassword(email: string, password: string): Promise<IUser> {
    const credential = await firebaseSignIn(auth, email, password);
    return mapUser(credential.user)!;
  }

  async createUserWithEmailAndPassword(email: string, password: string): Promise<IUser> {
    const credential = await firebaseCreateUser(auth, email, password);
    return mapUser(credential.user)!;
  }

  async signOut(): Promise<void> {
    await firebaseSignOut(auth);
  }

  async updateProfile(updates: { displayName?: string; photoURL?: string }): Promise<void> {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No authenticated user');
    await firebaseUpdateProfile(currentUser, updates);
  }

  async deleteUser(): Promise<void> {
    const currentUser = auth.currentUser;
    if (!currentUser) throw new Error('No authenticated user');
    await firebaseDeleteUser(currentUser);
  }
}

/**
 * Default auth provider instance
 *
 * To swap implementations, replace FirebaseAuthProvider with your custom class:
 * @example
 * import { Auth0Provider } from './auth0-provider';
 * export const authProvider: IAuthProvider = new Auth0Provider();
 */
export const authProvider: IAuthProvider = new FirebaseAuthProvider();
