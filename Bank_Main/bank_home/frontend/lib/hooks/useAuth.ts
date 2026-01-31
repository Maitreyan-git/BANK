import { useEffect, useState } from 'react';
import { getLoggedInUser } from '../services/Userservice';
import { useRouter } from 'next/navigation';

export default function useAuth(redirectTo = '/(auth)/sign-in') {
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    async function fetchUser() {
      setLoading(true);
      const u = await getLoggedInUser();
      setUser(u);
      setLoading(false);
      if (!u) router.push(redirectTo);
    }
    fetchUser();
  }, []);
  return { user, loading };
}
