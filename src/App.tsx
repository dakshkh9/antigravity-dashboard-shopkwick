import { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { KpiCards } from './components/KpiCards';
import { Charts } from './components/Charts';
import { ActivityTable } from './components/ActivityTable';
import { PerformancePage } from './components/PerformancePage';
import { DateProvider } from './contexts/DateContext';

type Page = 'overview' | 'performance';

function App() {
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [activePage, setActivePage] = useState<Page>('overview');

    useEffect(() => {
        if (isDarkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, [isDarkMode]);

    const toggleTheme = () => setIsDarkMode(!isDarkMode);

    return (
        <DateProvider>
            <div className="flex h-screen overflow-hidden bg-background">
                <Sidebar activePage={activePage} setActivePage={setActivePage} />

                <div className="flex-1 flex flex-col h-full overflow-hidden relative">
                    <Header toggleTheme={toggleTheme} isDarkMode={isDarkMode} />

                    <main className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6">
                        {activePage === 'overview' && (
                            <>
                                <KpiCards />
                                <Charts />
                                <ActivityTable />
                            </>
                        )}

                        {activePage === 'performance' && (
                            <PerformancePage />
                        )}
                    </main>
                </div>
            </div>
        </DateProvider>
    );
}

export default App;
