import { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import { ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useDate } from '@/contexts/DateContext';

export function KpiCards() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { dateRange } = useDate();

    useEffect(() => {
        async function fetchStats() {
            setLoading(true);
            try {
                let query = supabase
                    .from('google_sheets_sync')
                    .select('total_amount, is_repeat_customer');

                if (dateRange.startDate) {
                    query = query.gte('order_date', dateRange.startDate);
                }
                if (dateRange.endDate) {
                    query = query.lte('order_date', dateRange.endDate);
                }

                const { data, error } = await query;

                if (error) throw error;

                const totalRevenue = data.reduce((acc, curr) => acc + (Number(curr.total_amount) || 0), 0);
                const totalOrders = data.length;
                const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
                const repeatCount = data.filter(d => d.is_repeat_customer === 'Yes').length;
                const repeatRate = totalOrders > 0 ? (repeatCount / totalOrders) * 100 : 0;

                setStats({
                    totalRevenue,
                    totalOrders,
                    avgOrderValue,
                    repeatRate
                });
            } catch (err) {
                console.error('Error fetching stats:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, [dateRange]);

    const kpis = [
        {
            title: 'Total Revenue',
            value: stats ? `₹${(stats.totalRevenue / 1000000).toFixed(2)}M` : '₹0',
            delta: 'Overall cumulative',
            isPositive: true,
        },
        {
            title: 'Total Orders',
            value: stats ? stats.totalOrders.toLocaleString() : '0',
            delta: 'Total volume',
            isPositive: true,
        },
        {
            title: 'Avg. Order Value',
            value: stats ? `₹${Math.round(stats.avgOrderValue)}` : '₹0',
            delta: 'Per customer spend',
            isPositive: true,
        },
        {
            title: 'Repeat Rate',
            value: stats ? `${stats.repeatRate.toFixed(1)}%` : '0%',
            delta: 'Customer loyalty',
            isPositive: stats?.repeatRate > 20,
        },
    ];

    if (loading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {[1, 2, 3, 4].map((i) => (
                    <Card key={i} className="flex flex-col justify-center items-center py-10">
                        <Loader2 className="w-6 h-6 animate-spin text-accent-purple/50" />
                    </Card>
                ))}
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
            {kpis.map((kpi, i) => (
                <Card key={i} className="flex flex-col justify-between py-6">
                    <div className="flex justify-between items-start mb-2">
                        <p className="text-[13px] font-semibold text-[color:var(--text-primary)]">{kpi.title}</p>
                    </div>

                    <div className="flex flex-col mt-2">
                        <div className="flex items-baseline space-x-2">
                            <h3 className="text-[32px] font-bold tracking-tight text-[color:var(--text-primary)] leading-none">{kpi.value}</h3>
                        </div>

                        <div className={cn(
                            "flex items-center space-x-1 mt-4 pt-1",
                            kpi.isPositive ? 'text-accent-teal' : 'text-accent-pink'
                        )}>
                            {kpi.isPositive ? <ArrowUp className="w-[14px] h-[14px] stroke-[3px]" /> : <ArrowDown className="w-[14px] h-[14px] stroke-[3px]" />}
                            <span className="text-[11px] font-semibold tracking-wide whitespace-nowrap">{kpi.delta}</span>
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
}
