
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DashboardAuth({ children }) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/auth/me`,
          {
            method: 'GET',
            credentials: 'include',
            cache: 'no-store',
          }
        );

        if (!response.ok) {
          router.replace('/');
          return;
        }

        const data = await response.json();

        if (!data.success || data.admin?.role !== 'admin') {
          router.replace('/');
          return;
        }

        setChecking(false);
      } catch (error) {
        console.error('Authentication check failed:', error);
        router.replace('/');
      }
    };

    verifyAdmin();
  }, [router]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg font-medium text-gray-600">
          तपासत आहे...
        </p>
      </div>
    );
  }

  return children;
}
