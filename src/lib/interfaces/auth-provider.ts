/**
 * Authentication Provider Interface
 * 
 * Abstraction for authentication. Default uses Firebase Auth.
 * Can be swapped for Auth0, Supabase, custom JWT, etc.
 * 
 * To swap implementations:
 * 1. Create a class implementing IAuthProvider
 * 2. Update the auth exports in your provider file
 * 
 * @example Custom JWT Implementation
 * ```typescript
 * import type { IAuthProvider, IUser } from '../interfaces/auth-provider';
 * 
 * export class JWTAuthProvider implements IAuthProvider {
 *   private currentUser: IUser | null = null;
 *   
 *   async signInWithEmailAndPassword(email, password) {
 *     const response = await fetch('/api/auth/login', {
 *       method: 'POST',
 *       body: JSON.stringify({ email, password })
 *     });
 *     const data = await response.json();
 *     this.currentUser = data.user;
 *     return this.currentUser;
 *   }
 *   // ... implement other methods
 * }
 * ```
 */

/**
 * User object interface - minimal representation of an authenticated user
 */
export interface IUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

/**
 * Authentication provider interface
 */
export interface IAuthProvider {
  /**
   * Get the currently authenticated user
   */
  getCurrentUser(): IUser | null;

  /**
   * Subscribe to authentication state changes
   * @param callback - Called when auth state changes
   * @returns Unsubscribe function
   */
  onAuthStateChanged(callback: (user: IUser | null) => void): () => void;

  /**
   * Sign in with email and password
   */
  signInWithEmailAndPassword(email: string, password: string): Promise<IUser>;

  /**
   * Create a new user with email and password
   */
  createUserWithEmailAndPassword(email: string, password: string): Promise<IUser>;

  /**
   * Sign out the current user
   */
  signOut(): Promise<void>;

  /**
   * Update the current user's profile
   */
  updateProfile(updates: { displayName?: string; photoURL?: string }): Promise<void>;

  /**
   * Delete the current user's account
   */
  deleteUser(): Promise<void>;
}
