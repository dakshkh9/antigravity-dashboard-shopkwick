import { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, RadialBarChart, RadialBar, Legend
} from 'recharts';
import { Loader2, MapPin, Users, ShoppingBag, CreditCard, TrendingUp, Star } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useDate } from '@/contexts/DateContext';
import { cn } from '@/lib/utils';

const COLORS = ['#9D4EDD', '#FF6B35', '#22D3A5', '#F72585', '#3A86FF', '#FBBF24', '#A78BFA'];

// Themed tooltip component
function ThemedTooltip({ active, payload, label }: any) {
    if (active && payload && payload.length) {
        return (
            <div className="bg-[color:var(--card-bg)] border rounded-xl px-4 py-3 shadow-2xl text-xs">
                {label && <p className="text-[color:var(--text-secondary)] mb-1 font-medium">{label}</p>}
                {payload.map((p: any, i: number) => (
                    <p key={i} style={{ color: p.color || p.fill }} className="font-bold">
                        {p.name}: {typeof p.value === 'number' && p.value > 999 ? `₹${p.value.toLocaleString()}` : p.value.toLocaleString()}
                    </p>
                ))}
            </div>
        );
    }
    return null;
}

export function PerformancePage() {
    const { dateRange } = useDate();
    const [loading, setLoading] = useState(true);

    const [locationData, setLocationData] = useState<any[]>([]);
    const [paymentData, setPaymentData] = useState<any[]>([]);
    const [productData, setProductData] = useState<any[]>([]);
    const [customerStats, setCustomerStats] = useState<any>(null);
    const [orderStats, setOrderStats] = useState<any>(null);

    useEffect(() => {
        async function fetchAll() {
            setLoading(true);
            try {
                // Build base query with date filters
                const start = dateRange.startDate;
                const end = dateRange.endDate;

                // Fetch everything we need in one call
                let q = supabase
                    .from('google_sheets_sync')
                    .select('city, state, total_amount, payment_method, product_name, category, order_status, is_repeat_customer, customer_name');
                if (start) q = q.gte('order_date', start);
                if (end) q = q.lte('order_date', end);

                const { data, error } = await q;
                if (error) throw error;

                // --- Location Bifurcation ---
                const cityMap: Record<string, { revenue: number; count: number; state: string }> = {};
                data.forEach(row => {
                    if (!cityMap[row.city]) cityMap[row.city] = { revenue: 0, count: 0, state: row.state };
                    cityMap[row.city].revenue += Number(row.total_amount) || 0;
                    cityMap[row.city].count++;
                });
                const sortedCities = Object.entries(cityMap)
                    .map(([city, v]) => ({ city, ...v }))
                    .sort((a, b) => b.revenue - a.revenue)
                    .slice(0, 8);
                setLocationData(sortedCities);

                // --- Payment Method ---
                const payMap: Record<string, number> = {};
                data.forEach(row => {
                    payMap[row.payment_method] = (payMap[row.payment_method] || 0) + 1;
                });
                setPaymentData(
                    Object.entries(payMap)
                        .map(([name, value], i) => ({ name, value, color: COLORS[i % COLORS.length] }))
                        .sort((a, b) => b.value - a.value)
                );

                // --- Product Sales ---
                const prodMap: Record<string, { units: number; revenue: number; category: string }> = {};
                data.forEach(row => {
                    if (!prodMap[row.product_name]) prodMap[row.product_name] = { units: 0, revenue: 0, category: row.category };
                    prodMap[row.product_name].units++;
                    prodMap[row.product_name].revenue += Number(row.total_amount) || 0;
                });
                setProductData(
                    Object.entries(prodMap)
                        .map(([name, v]) => ({ name: name.length > 22 ? name.substring(0, 22) + '…' : name, fullName: name, ...v }))
                        .sort((a, b) => b.revenue - a.revenue)
                        .slice(0, 8)
                );

                // --- Customer Stats ---
                const totalOrders = data.length;
                const repeatCustomers = data.filter(d => d.is_repeat_customer === 'Yes').length;
                const newCustomers = totalOrders - repeatCustomers;
                const uniqueCustomers = new Set(data.map(d => d.customer_name)).size;
                const avgOrdersPerCustomer = uniqueCustomers > 0 ? (totalOrders / uniqueCustomers).toFixed(2) : '0';

                // Order status distribution
                const statusMap: Record<string, number> = {};
                data.forEach(row => {
                    statusMap[row.order_status] = (statusMap[row.order_status] || 0) + 1;
                });

                setCustomerStats({
                    totalOrders,
                    repeatCustomers,
                    newCustomers,
                    uniqueCustomers,
                    avgOrdersPerCustomer,
                    repeatRate: ((repeatCustomers / totalOrders) * 100).toFixed(1),
                    statusMap
                });

                setOrderStats({
                    totalRevenue: data.reduce((s, r) => s + (Number(r.total_amount) || 0), 0),
                });
            } catch (err) {
                console.error('Error fetching performance data:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchAll();
    }, [dateRange]);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <div className="flex flex-col items-center space-y-4">
                    <Loader2 className="w-12 h-12 animate-spin text-accent-purple" />
                    <p className="text-[color:var(--text-secondary)] text-sm">Loading performance analytics…</p>
                </div>
            </div>
        );
    }

    const statusColors: Record<string, string> = {
        'Delivered': '#22D3A5',
        'In Transit': '#FBBF24',
        'Cancelled': '#F72585',
        'Returned': '#FF6B35',
    };

    return (
        <div className="space-y-6">
            {/* Section: Customer Intelligence */}
            <div>
                <h2 className="text-sm font-semibold text-[color:var(--text-secondary)] uppercase tracking-wider mb-4">Customer Intelligence</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                        { icon: Users, label: 'Unique Customers', value: customerStats?.uniqueCustomers?.toLocaleString(), color: 'text-accent-purple', bg: 'bg-accent-purple/10' },
                        { icon: Star, label: 'Repeat Customers', value: customerStats?.repeatCustomers?.toLocaleString(), sub: `${customerStats?.repeatRate}% of total`, color: 'text-accent-teal', bg: 'bg-accent-teal/10' },
                        { icon: TrendingUp, label: 'Avg Orders / Customer', value: customerStats?.avgOrdersPerCustomer, color: 'text-accent-yellow', bg: 'bg-accent-yellow/10' },
                        { icon: ShoppingBag, label: 'New Customers', value: customerStats?.newCustomers?.toLocaleString(), color: 'text-accent-orange', bg: 'bg-accent-orange/10' },
                    ].map((stat, i) => (
                        <Card key={i} className="flex items-center p-5 gap-4">
                            <div className={cn('p-3 rounded-xl', stat.bg)}>
                                <stat.icon className={cn('w-5 h-5', stat.color)} />
                            </div>
                            <div>
                                <p className="text-[11px] font-medium text-[color:var(--text-secondary)] mb-1">{stat.label}</p>
                                <p className="text-2xl font-bold text-[color:var(--text-primary)]">{stat.value}</p>
                                {stat.sub && <p className="text-[10px] text-accent-teal mt-0.5">{stat.sub}</p>}
                            </div>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Section: Repeat vs New — Donut + Order Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="flex flex-col p-6 h-[340px]">
                    <h3 className="font-semibold text-sm mb-4">Repeat vs. New Customers</h3>
                    <div className="flex flex-1 items-center">
                        <ResponsiveContainer width="50%" height="100%">
                            <PieChart>
                                <Pie
                                    data={[
                                        { name: 'Repeat', value: customerStats?.repeatCustomers },
                                        { name: 'New', value: customerStats?.newCustomers },
                                    ]}
                                    cx="50%" cy="50%"
                                    innerRadius={55} outerRadius={80}
                                    paddingAngle={5} dataKey="value"
                                    stroke="none" cornerRadius={6}
                                >
                                    <Cell fill="#9D4EDD" />
                                    <Cell fill="#22D3A5" />
                                </Pie>
                                <Tooltip content={<ThemedTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="flex-1 space-y-4 pl-4">
                            {[
                                { label: 'Repeat Customers', value: customerStats?.repeatCustomers, pct: customerStats?.repeatRate, color: '#9D4EDD' },
                                { label: 'New Customers', value: customerStats?.newCustomers, pct: (100 - parseFloat(customerStats?.repeatRate || '0')).toFixed(1), color: '#22D3A5' },
                            ].map((item, i) => (
                                <div key={i}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full" style={{ background: item.color }}></span>
                                            <span className="text-xs text-[color:var(--text-secondary)]">{item.label}</span>
                                        </div>
                                        <span className="text-xs font-bold text-[color:var(--text-primary)]">{item.pct}%</span>
                                    </div>
                                    <div className="w-full h-1.5 rounded-full bg-[color:var(--border)]">
                                        <div className="h-full rounded-full transition-all duration-700" style={{ width: `${item.pct}%`, background: item.color }}></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </Card>

                <Card className="flex flex-col p-6 h-[340px]">
                    <h3 className="font-semibold text-sm mb-4">Order Status Distribution</h3>
                    <div className="flex-1 min-h-0">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={Object.entries(customerStats?.statusMap || {}).map(([name, value]) => ({ name, value }))}
                                layout="vertical"
                                margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
                            >
                                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                                <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} width={70} />
                                <Tooltip content={<ThemedTooltip />} />
                                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                                    {Object.keys(customerStats?.statusMap || {}).map((status, i) => (
                                        <Cell key={i} fill={statusColors[status] || COLORS[i]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Section: Location Bifurcation */}
            <div>
                <h2 className="text-sm font-semibold text-[color:var(--text-secondary)] uppercase tracking-wider mb-4">Location Bifurcation</h2>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Top Cities Bar Chart */}
                    <Card className="flex flex-col p-6 h-[380px]">
                        <h3 className="font-semibold text-sm mb-4">Revenue by City</h3>
                        <div className="flex-1 min-h-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={locationData} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                                    <YAxis type="category" dataKey="city" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} width={70} />
                                    <Tooltip content={<ThemedTooltip />} />
                                    <Bar dataKey="revenue" name="Revenue" radius={[0, 6, 6, 0]} barSize={14}>
                                        {locationData.map((_, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* City Cards Grid */}
                    <div className="grid grid-cols-2 gap-3 content-start">
                        {locationData.slice(0, 6).map((loc, i) => (
                            <Card key={i} className="p-4 flex items-start gap-3 hover:ring-1 hover:ring-accent-purple/30 transition-all">
                                <div className="mt-0.5 p-2 rounded-lg bg-accent-purple/10">
                                    <MapPin className="w-4 h-4 text-accent-purple" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-bold text-[color:var(--text-primary)] truncate">{loc.city}</p>
                                    <p className="text-[10px] text-[color:var(--text-secondary)] truncate">{loc.state}</p>
                                    <div className="flex items-center justify-between mt-2">
                                        <span className="text-xs font-semibold" style={{ color: COLORS[i % COLORS.length] }}>₹{(loc.revenue / 1000).toFixed(1)}k</span>
                                        <span className="text-[10px] text-[color:var(--text-secondary)]">{loc.count} orders</span>
                                    </div>
                                    <div className="mt-1.5 h-1 rounded-full bg-[color:var(--border)]">
                                        <div
                                            className="h-full rounded-full"
                                            style={{
                                                width: `${(loc.revenue / locationData[0].revenue) * 100}%`,
                                                background: COLORS[i % COLORS.length]
                                            }}
                                        />
                                    </div>
                                </div>
                            </Card>
                        ))}
                    </div>
                </div>
            </div>

            {/* Section: Product & Payment Analytics */}
            <div>
                <h2 className="text-sm font-semibold text-[color:var(--text-secondary)] uppercase tracking-wider mb-4">Product & Payment Analytics</h2>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Product-wise Sales Distribution */}
                    <Card className="lg:col-span-2 flex flex-col p-6 h-[420px]">
                        <h3 className="font-semibold text-sm mb-4">Product-wise Sales Distribution</h3>
                        <div className="flex-1 min-h-0">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={productData} margin={{ top: 0, right: 10, left: -10, bottom: 60 }}>
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fontSize: 10, fill: 'var(--text-secondary)' }}
                                        angle={-35}
                                        textAnchor="end"
                                    />
                                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                                    <Tooltip content={<ThemedTooltip />} />
                                    <Bar dataKey="revenue" name="Revenue" radius={[4, 4, 0, 0]} barSize={28}>
                                        {productData.map((entry, i) => (
                                            <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </Card>

                    {/* Payment Method Doughnut */}
                    <Card className="flex flex-col p-6 h-[420px]">
                        <h3 className="font-semibold text-sm mb-4">Payment Methods</h3>
                        <div className="relative flex justify-center" style={{ height: 200 }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={paymentData}
                                        cx="50%" cy="50%"
                                        innerRadius={55} outerRadius={80}
                                        paddingAngle={4} dataKey="value"
                                        stroke="none" cornerRadius={6}
                                    >
                                        {paymentData.map((entry, i) => (
                                            <Cell key={i} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip content={<ThemedTooltip />} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="mt-4 space-y-2.5 overflow-y-auto flex-1">
                            {paymentData.map((item, i) => (
                                <div key={i} className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: item.color }}></span>
                                        <span className="text-xs text-[color:var(--text-secondary)]">{item.name}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-16 h-1.5 rounded-full bg-[color:var(--border)]">
                                            <div className="h-full rounded-full" style={{ width: `${(item.value / paymentData[0].value) * 100}%`, background: item.color }}></div>
                                        </div>
                                        <span className="text-xs font-bold text-[color:var(--text-primary)] w-10 text-right">{item.value.toLocaleString()}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </Card>
                </div>
            </div>

            {/* Section: Top Products Table */}
            <Card className="flex flex-col p-6">
                <h3 className="font-semibold text-sm mb-4">Top Products Breakdown</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-[13px] whitespace-nowrap">
                        <thead>
                            <tr className="border-b text-[color:var(--text-secondary)] font-medium">
                                <th className="pb-3 px-3">#</th>
                                <th className="pb-3 px-3">Product</th>
                                <th className="pb-3 px-3">Category</th>
                                <th className="pb-3 px-3">Units Sold</th>
                                <th className="pb-3 px-3">Revenue</th>
                                <th className="pb-3 px-3">Share</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productData.map((prod, i) => (
                                <tr key={i} className="border-b last:border-0 hover:bg-background-sidebar/50 transition-colors">
                                    <td className="py-3 px-3 text-[color:var(--text-secondary)]">{i + 1}</td>
                                    <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: COLORS[i % COLORS.length] }}></span>
                                            <span className="font-medium text-[color:var(--text-primary)]">{prod.fullName || prod.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-3 px-3">
                                        <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-accent-purple/10 text-accent-purple">{prod.category}</span>
                                    </td>
                                    <td className="py-3 px-3 font-semibold text-[color:var(--text-primary)]">{prod.units.toLocaleString()}</td>
                                    <td className="py-3 px-3 font-semibold text-accent-teal">₹{prod.revenue.toLocaleString()}</td>
                                    <td className="py-3 px-3">
                                        <div className="flex items-center gap-2">
                                            <div className="w-20 h-1.5 rounded-full bg-[color:var(--border)]">
                                                <div
                                                    className="h-full rounded-full"
                                                    style={{ width: `${(prod.revenue / (productData[0]?.revenue || 1)) * 100}%`, background: COLORS[i % COLORS.length] }}
                                                />
                                            </div>
                                            <span className="text-[11px] text-[color:var(--text-secondary)]">{((prod.revenue / (orderStats?.totalRevenue || 1)) * 100).toFixed(1)}%</span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
}
