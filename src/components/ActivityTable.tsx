import { useEffect, useState } from 'react';
import { Card } from './ui/Card';
import { MoreHorizontal, ChevronDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/lib/supabase';
import { useDate } from '@/contexts/DateContext';

interface Order {
    id: number;
    order_id: string;
    customer_name: string;
    product_name: string;
    total_amount: number;
    order_status: string;
    order_date: string;
}

export function ActivityTable() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const { dateRange } = useDate();

    useEffect(() => {
        async function fetchOrders() {
            setLoading(true);
            try {
                let query = supabase
                    .from('google_sheets_sync')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (dateRange.startDate) {
                    query = query.gte('order_date', dateRange.startDate);
                }
                if (dateRange.endDate) {
                    query = query.lte('order_date', dateRange.endDate);
                }

                const { data, error } = await query.limit(10);

                if (error) throw error;
                setOrders(data || []);
            } catch (err) {
                console.error('Error fetching orders:', err);
            } finally {
                setLoading(false);
            }
        }

        fetchOrders();
    }, [dateRange]);

    return (
        <Card className="flex flex-col p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-semibold text-sm">Recent Sales</h3>
                <button className="flex items-center space-x-2 text-xs font-medium border rounded-full px-4 py-2 hover:bg-background-sidebar transition-colors text-[color:var(--text-primary)] backdrop-blur-md">
                    <span className="opacity-70">Sort: Latest</span>
                    <ChevronDown className="w-3.5 h-3.5 opacity-70" />
                </button>
            </div>

            <div className="overflow-x-auto">
                {loading ? (
                    <div className="flex justify-center items-center py-12">
                        <Loader2 className="w-6 h-6 animate-spin text-accent-purple" />
                    </div>
                ) : (
                    <table className="w-full text-left text-[13px] whitespace-nowrap border-collapse">
                        <thead>
                            <tr className="border-b text-[color:var(--text-secondary)] font-medium">
                                <th className="pb-4 px-3 font-medium">Customer</th>
                                <th className="pb-4 px-3 font-medium">Order ID</th>
                                <th className="pb-4 px-3 font-medium">Product</th>
                                <th className="pb-4 px-3 font-medium">Amount</th>
                                <th className="pb-4 px-3 font-medium">Status</th>
                                <th className="pb-4 px-3 font-medium text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((row) => (
                                <tr key={row.id} className="border-b last:border-0 hover:bg-background-sidebar/50 transition-colors group">
                                    <td className="py-4 px-3">
                                        <div className="flex flex-row items-center space-x-3 transition-transform group-hover:translate-x-1 duration-300">
                                            <div className="w-[30px] h-[30px] rounded-full bg-accent-purple/10 flex items-center justify-center text-[10px] font-bold text-accent-purple">
                                                {row.customer_name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <span className="font-medium text-[color:var(--text-primary)]">{row.customer_name}</span>
                                        </div>
                                    </td>
                                    <td className="py-4 px-3 text-[color:var(--text-secondary)]">{row.order_id}</td>
                                    <td className="py-4 px-3 text-[color:var(--text-secondary)] truncate max-w-[150px]">{row.product_name}</td>
                                    <td className="py-4 px-3 font-semibold text-[color:var(--text-primary)]">₹{row.total_amount}</td>
                                    <td className="py-4 px-3">
                                        <span className={cn(
                                            "px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase",
                                            row.order_status === 'Delivered'
                                                ? "text-accent-teal border border-accent-teal/30 bg-accent-teal/5"
                                                : row.order_status === 'Cancelled'
                                                    ? "text-accent-pink border border-accent-pink/30 bg-accent-pink/5"
                                                    : "text-accent-yellow border border-accent-yellow/30 bg-accent-yellow/5"
                                        )}>
                                            {row.order_status}
                                        </span>
                                    </td>
                                    <td className="py-4 px-3 text-right">
                                        <div className="flex justify-end space-x-4 text-[color:var(--text-secondary)] opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button className="hover:text-[color:var(--text-primary)] transition-colors"><MoreHorizontal className="w-[18px] h-[18px]" /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </Card>
    );
}
