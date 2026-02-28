import { Search, SlidersHorizontal, Bell, Moon, Sun, Calendar } from 'lucide-react';
import { useDate } from '../contexts/DateContext';

export function Header({ toggleTheme, isDarkMode }: { toggleTheme: () => void, isDarkMode: boolean }) {
    const { dateRange, setDateRange } = useDate();

    return (
        <header className="flex items-center justify-between px-8 py-5 border-b bg-background/50 backdrop-blur-md z-10 sticky top-0">
            <div className="flex flex-col justify-center">
                <h1 className="text-xl md:text-2xl font-bold text-[color:var(--text-primary)] flex items-center">
                    <span className="inline-block origin-bottom-right rotate-6 mr-2 animate-pulse text-2xl">👋🏼</span> Hello, Daksh Khedekar
                </h1>
                <p className="text-xs md:text-sm text-[color:var(--text-secondary)] mt-1 ml-1 cursor-pointer hover:text-primary-2 transition-colors">
                    28 February 2026
                </p>
            </div>

            <div className="flex items-center space-x-4">
                <div className="hidden md:flex items-center space-x-2 bg-background-sidebar border rounded-[12px] p-1 px-3">
                    <Calendar className="w-4 h-4 text-[color:var(--text-secondary)] mr-1" />
                    <input
                        type="date"
                        value={dateRange.startDate}
                        onChange={(e) => setDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                        className="bg-transparent text-sm text-[color:var(--text-primary)] outline-none border-none py-1 [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:invert-[var(--icon-invert)]"
                    />
                    <span className="text-[color:var(--text-secondary)] opacity-50 px-1">-</span>
                    <input
                        type="date"
                        value={dateRange.endDate}
                        onChange={(e) => setDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                        className="bg-transparent text-sm text-[color:var(--text-primary)] outline-none border-none py-1 [&::-webkit-calendar-picker-indicator]:opacity-50 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:invert-[var(--icon-invert)]"
                    />
                </div>

                <div className="relative group hidden lg:block ml-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[color:var(--text-secondary)] group-focus-within:text-primary-2 transition-colors" />
                    <input
                        type="text"
                        placeholder="Search"
                        className="w-48 xl:w-64 pl-10 pr-4 py-2 bg-background-sidebar border rounded-[12px] text-sm outline-none focus:ring-2 focus:ring-primary-2/50 transition-all text-[color:var(--text-primary)] placeholder-[color:var(--text-secondary)]"
                    />
                </div>

                <button className="p-2 border rounded-full text-[color:var(--text-secondary)] hover:bg-background-sidebar hover:text-[color:var(--text-primary)] transition-colors">
                    <SlidersHorizontal className="w-4 h-4" />
                </button>

                <button className="p-2 border rounded-full text-[color:var(--text-secondary)] hover:bg-background-sidebar hover:text-[color:var(--text-primary)] transition-colors relative">
                    <Bell className="w-4 h-4" />
                    <span className="absolute top-1 right-1.5 w-2 h-2 bg-accent-pink rounded-full border border-background"></span>
                </button>

                <button
                    onClick={toggleTheme}
                    className="p-2 border rounded-full text-[color:var(--text-secondary)] hover:bg-background-sidebar hover:text-primary-2 transition-colors ml-4"
                >
                    {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
            </div>
        </header>
    );
}
