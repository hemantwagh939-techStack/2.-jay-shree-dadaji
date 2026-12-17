
'use client';

import { createContext, useContext, useState } from 'react';

const DashboardUIContext = createContext(null);

export function DashboardUIProvider({ children }) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <DashboardUIContext.Provider
            value={{ sidebarOpen, setSidebarOpen }}
        >
            {children}
        </DashboardUIContext.Provider>
    );
}

export function useDashboardUI() {
    const context = useContext(DashboardUIContext);

    if (!context) {
        throw new Error(
            'useDashboardUI must be used inside DashboardUIProvider'
        );
    }

    return context;
}
