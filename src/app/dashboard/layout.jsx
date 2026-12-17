
import { Suspense } from 'react';
import DashboardAuth from './DashboardAuth';
import { DashboardUIProvider } from './DashboardUIContext';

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
            <DashboardAuth>
                <DashboardUIProvider>
                    {children}
                </DashboardUIProvider>
            </DashboardAuth>
        </Suspense>
    );
}
