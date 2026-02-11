/**
 * Auth Access Layer
 *
 * This file provides backward-compatible exports that use the new
 * dependency injection architecture internally.
 *
 * For new code, prefer importing directly from:
 * import { authProvider } from '@/lib/providers/firebase-auth-provider';
 *
 * To swap the auth provider (e.g., to Auth0, Supabase, or custom JWT):
 * @see src/lib/providers/firebase-auth-provider.ts
 */

import { authProvider } from '../providers/firebase-auth-provider';
import type { IUser } from '../interfaces/auth-provider';

export type { IUser };

export function getCurrentUser(): IUser | null {
  return authProvider.getCurrentUser();
}

export function onAuthStateChanged(callback: (user: IUser | null) => void): () => void {
  return authProvider.onAuthStateChanged(callback);
}

export async function signInWithEmailAndPassword(email: string, password: string): Promise<IUser> {
  return authProvider.signInWithEmailAndPassword(email, password);
}

export async function createUserWithEmailAndPassword(email: string, password: string): Promise<IUser> {
  return authProvider.createUserWithEmailAndPassword(email, password);
}

export async function signOut(): Promise<void> {
  return authProvider.signOut();
}

export async function updateProfile(updates: { displayName?: string; photoURL?: string }): Promise<void> {
  return authProvider.updateProfile(updates);
}

export async function deleteUser(): Promise<void> {
  return authProvider.deleteUser();
}
