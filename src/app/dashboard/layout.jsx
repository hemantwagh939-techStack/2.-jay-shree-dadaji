
import { Suspense } from 'react';
import DashboardAuth from './DashboardAuth';

export const instant = false;

export default function DashboardLayout({ children }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          तपासत आहे...
        </div>
      }
    >
      <DashboardAuth>{children}</DashboardAuth>
    </Suspense>
  );
}
