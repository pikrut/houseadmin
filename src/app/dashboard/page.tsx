"use client";

import { useEffect, useState } from "react";
import { fetchStats } from "@/lib/api";
import { Users, AlertTriangle, MessageCircle, Activity } from "lucide-react";
import StatsCard from "@/components/StatsCard";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<any>(null);

    useEffect(() => {
        async function load() {
            const stats = await fetchStats();
            setData(stats);
            setLoading(false);
        }
        load();
    }, []);

    if (loading) return <div className="text-primary animate-pulse">Scanning System Data...</div>;

    // Calculate stats
    const activeVisits = data.visits.filter((v: any) => v.status === "active").length;
    const maintenanceOpen = data.maintenance.filter((m: any) => m.status === "open").length;
    const criticalFeedback = data.feedback.filter((f: any) => f.rating < 4).length;

    const chartData = [
        { name: "Guests", value: data.visits.length },
        { name: "Maintenance", value: data.maintenance.length },
        { name: "Feedback", value: data.feedback.length },
    ];

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight text-white flex items-center gap-3">
                    <Activity className="text-primary" />
                    COMMAND CENTER
                </h1>
                <div className="text-sm text-gray-500 font-mono">
                    SYS_TIME: {new Date().toLocaleTimeString()}
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="Total Visits"
                    value={data.visits.length}
                    icon={<Users size={24} />}
                    trend={`${activeVisits} Active Now`}
                    color="primary"
                />
                <StatsCard
                    title="Maintenance Tix"
                    value={data.maintenance.length}
                    icon={<AlertTriangle size={24} />}
                    trend={`${maintenanceOpen} Open`}
                    color="warning"
                />
                <StatsCard
                    title="Feedback Rec'd"
                    value={data.feedback.length}
                    icon={<MessageCircle size={24} />}
                    trend="Avg Rating: 4.5"
                    color="secondary"
                />
                <StatsCard
                    title="Critical Items"
                    value={criticalFeedback}
                    icon={<AlertTriangle size={24} />}
                    color="danger"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-96">
                <div className="cockpit-panel p-6 rounded-xl border border-primary/20">
                    <h3 className="text-gray-400 text-sm uppercase mb-6 tracking-widest">Entry Metrics</h3>
                    <ResponsiveContainer width="100%" height="90%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis dataKey="name" stroke="#888" tick={{ fill: '#888' }} />
                            <YAxis stroke="#888" tick={{ fill: '#888' }} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#02020a', borderColor: '#333' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Bar dataKey="value" fill="#00f0ff" barSize={50} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="cockpit-panel p-6 rounded-xl border border-primary/20 flex flex-col items-center justify-center text-center">
                    <h3 className="text-gray-400 text-sm uppercase mb-4 tracking-widest">System Health</h3>
                    <div className="w-48 h-48 rounded-full border-4 border-success/30 border-t-success flex items-center justify-center animate-pulseShadow">
                        <span className="text-4xl font-bold text-success font-mono">98%</span>
                    </div>
                    <p className="mt-4 text-success/80 text-sm">All Systems Operational</p>
                </div>
            </div>
        </div>
    );
}
