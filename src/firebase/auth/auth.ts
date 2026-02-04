'use client';
import {
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import { Firestore, doc, setDoc } from 'firebase/firestore';

import { errorEmitter } from '@/firebase/error-emitter';
import { AuthError, FirestorePermissionError } from '@/firebase/errors';

export async function signUpWithEmail(
  auth: Auth,
  firestore: Firestore,
  name: string,
  email: string,
  password: string
): Promise<User> {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;
    await updateProfile(user, { displayName: name });
    
    const userRef = doc(firestore, 'users', user.uid);
    const userData = {
        displayName: name,
        email: email,
      };

    setDoc(userRef, userData)
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: userRef.path,
          operation: 'create',
          requestResourceData: userData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });

    return user;
  } catch (error: any) {
    const authError = new AuthError(error.code, error.message);
    errorEmitter.emit('auth-error', authError);
    throw authError;
  }
}

export async function signInWithEmail(
  auth: Auth,
  email: string,
  password: string
): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    return userCredential.user;
  } catch (error: any) {
    const authError = new AuthError(error.code, error.message);
    errorEmitter.emit('auth-error', authError);
    throw authError;
  }
}

export async function signOutUser(auth: Auth): Promise<void> {
  try {
    await signOut(auth);
  } catch (error: any) {
    const authError = new AuthError(error.code, error.message);
    errorEmitter.emit('auth-error', authError);
    throw authError;
  }
}
