import { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, YAxis } from 'recharts';
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useDate } from '@/contexts/DateContext';

export function Charts() {
    const [activityData, setActivityData] = useState<any[]>([]);
    const [revenueData, setRevenueData] = useState<any[]>([]);
    const [categoryData, setCategoryData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const { dateRange } = useDate();

    useEffect(() => {
        async function fetchChartData() {
            setLoading(true);
            try {
                let query = supabase
                    .from('google_sheets_sync')
                    .select('order_date, total_amount, category');

                if (dateRange.startDate) {
                    query = query.gte('order_date', dateRange.startDate);
                }
                if (dateRange.endDate) {
                    query = query.lte('order_date', dateRange.endDate);
                }

                const { data, error } = await query;

                if (error) throw error;

                // 1. Process Category Data (Assets Chart)
                const catMap: Record<string, number> = {};
                data.forEach(row => {
                    catMap[row.category] = (catMap[row.category] || 0) + 1;
                });
                const colors = ['#9D4EDD', '#FF6B35', '#22D3A5', '#F72585', '#3A86FF'];
                const sortedCats = Object.entries(catMap)
                    .map(([name, value], i) => ({ name, value, color: colors[i % colors.length] }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 4);
                setCategoryData(sortedCats);

                // 2. Process Activity Data (Daily earnings for last 7 available days)
                const dayMap: Record<string, number> = {};
                data.forEach(row => {
                    dayMap[row.order_date] = (dayMap[row.order_date] || 0) + Number(row.total_amount);
                });
                const sortedDays = Object.entries(dayMap)
                    .sort((a, b) => a[0].localeCompare(b[0]))
                    .slice(-7)
                    .map(([date, amount]) => ({
                        name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
                        earning: amount,
                        spent: amount * 0.4
                    }));
                setActivityData(sortedDays);

                // 3. Process Revenue Data (Weekly)
                const weekMap: Record<string, number> = {};
                data.forEach(row => {
                    const date = new Date(row.order_date);
                    const week = `Week ${Math.ceil(date.getDate() / 7)}`;
                    const month = date.toLocaleString('default', { month: 'short' });
                    const key = `${month} ${week}`;
                    weekMap[key] = (weekMap[key] || 0) + Number(row.total_amount);
                });
                const sortedWeeks = Object.entries(weekMap)
                    .slice(-4)
                    .map(([name, value]) => ({ name, value }));
                setRevenueData(sortedWeeks);

            } catch (err) {
                console.error('Error fetching chart data:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchChartData();
    }, [dateRange]);

    if (loading) {
        return (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map(i => (
                    <Card key={i} className="flex justify-center items-center h-[320px]">
                        <Loader2 className="w-8 h-8 animate-spin text-accent-purple/50" />
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="flex flex-col h-[320px]">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-sm">Activity (Earnings)</h3>
                    <div className="flex space-x-4 text-[10px] text-[color:var(--text-secondary)] font-medium tracking-wide">
                        <div className="flex items-center">
                            <span className="w-2 h-2 rounded-full bg-primary-2 mr-1.5 block"></span>
                            Gross
                        </div>
                    </div>
                </div>
                <div className="flex-1 min-h-[0]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={activityData} barGap={4} margin={{ top: 0, right: 0, left: -25, bottom: 0 }}>
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={(val) => `₹${val / 1000}k`} />
                            <XAxis dataKey="name" axisLine={{ stroke: 'var(--border)' }} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} dy={10} />
                            <Tooltip cursor={{ fill: 'var(--sidebar-bg)' }} contentStyle={{ backgroundColor: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border)', fontSize: '12px', color: 'var(--text-primary)' }} itemStyle={{ color: 'var(--text-primary)' }} />
                            <Bar dataKey="earning" fill="#9D4EDD" radius={[4, 4, 4, 4]} barSize={12} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card className="flex flex-col h-[320px]">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-semibold text-sm">Revenue Trend</h3>
                </div>
                <div className="flex-1 min-h-[0] relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData} margin={{ top: 25, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#F72585" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#F72585" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis dataKey="name" axisLine={true} stroke="var(--border)" tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} dy={10} />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border)' }} />
                            <Area type="monotone" dataKey="value" stroke="#F72585" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>

            <Card className="flex flex-col h-[320px]">
                <div className="flex justify-between items-center mb-0">
                    <h3 className="font-semibold text-sm">Category Split</h3>
                </div>
                <div className="flex-1 min-h-[0] relative flex justify-center items-center">
                    <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none z-10 bottom-4">
                        <h2 className="text-2xl font-bold mt-2 text-[color:var(--text-primary)] tracking-tight">{categoryData.length}</h2>
                        <p className="text-[10px] text-[color:var(--text-secondary)] mt-0.5">Top Categories</p>
                    </div>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={categoryData}
                                cx="50%"
                                cy="45%"
                                innerRadius={65}
                                outerRadius={80}
                                paddingAngle={6}
                                dataKey="value"
                                stroke="none"
                                cornerRadius={8}
                            >
                                {categoryData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <Tooltip contentStyle={{ backgroundColor: 'var(--card-bg)', borderRadius: '12px', border: '1px solid var(--border)', color: 'var(--text-primary)' }} itemStyle={{ color: 'var(--text-primary)' }} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>
    );
}
