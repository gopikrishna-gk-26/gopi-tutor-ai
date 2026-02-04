'use client';
import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { AuthError, FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handleAuthError = (error: AuthError) => {
      console.error('Authentication Error:', error);
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: error.message,
      });
    };

    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error(error.message);
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: "You don't have permission to do that.",
      });
    };

    errorEmitter.on('auth-error', handleAuthError);
    errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      errorEmitter.off('auth-error', handleAuthError);
      errorEmitter.off('permission-error', handlePermissionError);
    };
  }, [toast]);

  return null;
}
