import { Home, BarChart2, FileText, History, Rss, User, Inbox, HelpCircle, Settings, X, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

type Page = 'overview' | 'performance';

interface SidebarProps {
    activePage: Page;
    setActivePage: (page: Page) => void;
}

const navMain = [
    { icon: Home, label: 'Overview', id: 'overview' as Page },
    { icon: BarChart2, label: 'Performance', id: 'performance' as Page },
    { icon: FileText, label: 'Report builder', id: null },
    { icon: History, label: 'History', id: null },
    { icon: Rss, label: 'Live feed', id: null },
];

const navGeneral = [
    { icon: User, label: 'Profile' },
    { icon: Inbox, label: 'Inbox' },
    { icon: HelpCircle, label: 'Help' },
    { icon: Settings, label: 'Settings' },
];

export function Sidebar({ activePage, setActivePage }: SidebarProps) {
    return (
        <aside className="w-64 bg-background-sidebar hidden md:flex flex-col border-r shrink-0 h-full overflow-y-auto">
            <div className="p-6 flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-1 to-primary-3 flex items-center justify-center shadow-lg">
                    <div className="w-4 h-4 rounded-full bg-white opacity-90" />
                </div>
                <span className="font-bold text-lg tracking-wide text-[color:var(--text-primary)]">ShopKwick</span>
            </div>

            <div className="px-4 py-2">
                <p className="text-xs font-semibold text-[color:var(--text-secondary)] mb-4 uppercase tracking-wider px-2">Main</p>
                <nav className="space-y-1">
                    {navMain.map((item) => (
                        <button
                            key={item.label}
                            onClick={() => item.id && setActivePage(item.id)}
                            className={cn(
                                "w-full flex items-center space-x-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all",
                                activePage === item.id
                                    ? "bg-gradient-to-r from-primary-1 via-primary-2 to-primary-3 text-white shadow-md shadow-primary-2/20"
                                    : "text-[color:var(--text-secondary)] hover:bg-background-card hover:text-[color:var(--text-primary)]",
                                !item.id && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            <item.icon className="w-4 h-4" />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </div>

            <div className="px-4 py-4 mt-2">
                <p className="text-xs font-semibold text-[color:var(--text-secondary)] mb-4 uppercase tracking-wider px-2">General</p>
                <nav className="space-y-1">
                    {navGeneral.map((item) => (
                        <a
                            key={item.label}
                            href="#"
                            className="flex items-center space-x-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-[color:var(--text-secondary)] hover:bg-background-card hover:text-[color:var(--text-primary)] transition-all"
                        >
                            <item.icon className="w-4 h-4" />
                            <span>{item.label}</span>
                        </a>
                    ))}
                </nav>
            </div>

            <div className="mt-auto p-4">
                <div className="rounded-xl overflow-hidden relative group cursor-pointer mb-4">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-1 to-primary-3 opacity-90"></div>
                    <div className="relative p-4 text-white">
                        <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-lg">Go Pro</h4>
                            <X className="w-4 h-4 opacity-70 hover:opacity-100" />
                        </div>
                        <p className="text-xs opacity-90 mb-4 leading-relaxed">
                            Use premium features to professionally monitor your business.
                        </p>
                        <button className="text-xs font-semibold py-1.5 px-3 rounded-md bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-md flex items-center space-x-1">
                            <span className="text-[10px] uppercase">✨</span>
                            <span>Try Now</span>
                        </button>
                    </div>
                </div>

                <div className="flex items-center p-2 mt-4 space-x-3 border-t pt-4">
                    <img
                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=Daksh"
                        alt="Daksh Khedekar"
                        className="w-10 h-10 rounded-full bg-background-card p-1 border"
                    />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate text-[color:var(--text-primary)]">Daksh Khedekar</p>
                        <p className="text-xs truncate text-[color:var(--text-secondary)]">daksh@shopkwick.in</p>
                    </div>
                    <button className="p-1.5 text-[color:var(--text-secondary)] hover:text-accent-pink transition-colors">
                        <LogOut className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </aside>
    );
}
