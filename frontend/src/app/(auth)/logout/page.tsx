'use client';

import { useState } from 'react';
import { logout } from '@/lib/api/client/users';
import { useRouter } from 'next/navigation';
import Button from '@/ui/components/button';
import type { SubmitEvent } from 'react';

export default function LogoutPage() {
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      await logout();
      router.push('/');  
    } catch (error) {
      console.error(error);
      setError('Logout failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Logout</h1>

      <form onSubmit={handleSubmit}>
        <Button
          label="Logout" 
          type="submit"
          disabled={loading}>
        </Button>
      </form>
    </>
  );
}