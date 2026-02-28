import React, { createContext, useContext, useState, ReactNode } from 'react';

type DateRange = {
    startDate: string;
    endDate: string;
};

interface DateContextType {
    dateRange: DateRange;
    setDateRange: React.Dispatch<React.SetStateAction<DateRange>>;
}

const DateContext = createContext<DateContextType | undefined>(undefined);

export function DateProvider({ children }: { children: ReactNode }) {
    // Default range that covers the mock data
    const [dateRange, setDateRange] = useState<DateRange>({
        startDate: '2025-12-01',
        endDate: '2026-12-31'
    });

    return (
        <DateContext.Provider value={{ dateRange, setDateRange }}>
            {children}
        </DateContext.Provider>
    );
}

export function useDate() {
    const context = useContext(DateContext);
    if (!context) {
        throw new Error('useDate must be used within a DateProvider');
    }
    return context;
}
