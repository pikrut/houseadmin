"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useOrganization } from "@/context/OrganizationContext";
import { motion } from "framer-motion";
import { fetchCurrentUser, fetchOrgMetrics } from "@/lib/api";
import { LogOut, Building2, ArrowRight } from "lucide-react";
import Cookies from "js-cookie";

export default function SelectOrganization() {
    const router = useRouter();
    const { setOrganization, setUserOrganizations, userOrganizations } = useOrganization();
    const [isLoading, setIsLoading] = useState(true);
    const [metrics, setMetrics] = useState<Record<number, any>>({});

    const gradients = [
        "from-blue-600 to-cyan-500",
        "from-purple-600 to-pink-500",
        "from-emerald-500 to-teal-400",
        "from-orange-500 to-amber-400",
        "from-indigo-600 to-violet-500",
    ];

    useEffect(() => {
        const loadOrgs = async () => {
            try {
                const user = await fetchCurrentUser();
                if (user && user.organizations) {
                    setUserOrganizations(user.organizations);

                    // Fetch metrics for each org
                    const metricsData: Record<number, any> = {};
                    await Promise.all(user.organizations.map(async (org: any) => {
                        // Use documentId for fetching metrics logic
                        if (org.documentId) {
                            metricsData[org.id] = await fetchOrgMetrics(org.documentId);
                        }
                    }));
                    setMetrics(metricsData);
                }
            } catch (error) {
                console.error("Failed to load organizations", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadOrgs();
    }, [setUserOrganizations]);

    const handleSelect = (org: any) => {
        setOrganization(org);
        router.push("/dashboard");
    };

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        Cookies.remove("adminToken");
        router.push("/login");
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#02020a] text-white">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                    <p className="text-zinc-400 animate-pulse">Loading Workspace...</p>
                </div>
            </div>
        );
    }

    return (
        <main className="min-h-screen w-full flex flex-col items-center justify-center bg-[#02020a] relative overflow-hidden p-6 md:p-12">

            {/* Ambient Background */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-[150px]" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-500/10 rounded-full blur-[150px]" />
                <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-20" />
            </div>

            {/* Logout Button */}
            <div className="absolute top-6 right-6 z-20">
                <button
                    onClick={handleLogout}
                    className="group flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 border border-white/10 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400 text-zinc-400 transition-all duration-300 backdrop-blur-md"
                >
                    <LogOut size={16} className="group-hover:-translate-x-0.5 transition-transform" />
                    <span className="font-medium text-sm">Logout</span>
                </button>
            </div>

            <div className="z-10 w-full max-w-6xl space-y-12">
                <div className="text-center space-y-4">
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="inline-block"
                    >
                        <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 drop-shadow-[0_0_15px_rgba(0,0,255,0.3)]">
                            Select Workspace
                        </h1>
                    </motion.div>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-zinc-400 text-lg max-w-2xl mx-auto"
                    >
                        Choose the organization you want to manage today. Your dashboard will customize based on your selection.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {userOrganizations.length === 0 ? (
                        <div className="col-span-full text-center py-20 bg-white/5 rounded-3xl border border-white/10 border-dashed">
                            <p className="text-zinc-500 text-lg">No organizations found associated with your account.</p>
                            <p className="text-zinc-600 text-sm mt-2">Please contact your super admin.</p>
                        </div>
                    ) : (
                        userOrganizations.map((org, index) => {
                            const orgMetrics = metrics[org.id] || { activeGuests: 0, maintenance: 0, rating: "-" };
                            const gradient = gradients[index % gradients.length];

                            return (
                                <motion.button
                                    key={org.id}
                                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    transition={{ delay: index * 0.1 }}
                                    whileHover={{ scale: 1.02, y: -5 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => handleSelect(org)}
                                    className="relative group text-left h-full"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-white/0 rounded-3xl blur-xl opacity-0 group-hover:opacity-30 transition-opacity duration-500" />

                                    <div className="relative h-full bg-[#0a0a12]/80 backdrop-blur-xl border border-white/10 p-6 rounded-3xl overflow-hidden group-hover:border-white/20 transition-colors duration-300 flex flex-col">

                                        {/* Decorative Gradient Bar */}
                                        <div className={`absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r ${gradient}`} />

                                        <div className="flex justify-between items-start mb-6">
                                            <div className={`p-3 rounded-2xl bg-gradient-to-br ${gradient} bg-opacity-10 text-white shadow-lg shadow-white/5`}>
                                                <Building2 size={24} />
                                            </div>
                                            <div className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-zinc-400 group-hover:text-white transition-colors">
                                                Admin Access
                                            </div>
                                        </div>

                                        <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-zinc-300 transition-all">
                                            {org.name}
                                        </h3>
                                        <p className="text-sm text-zinc-500 mb-8 line-clamp-2 min-h-[40px]">
                                            {org.description || "Manage guests, maintenance, and feedback for this property."}
                                        </p>

                                        {/* Metrics Grid */}
                                        <div className="grid grid-cols-2 gap-3 mt-auto mb-6">
                                            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Guests</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-lg font-semibold text-white">{orgMetrics.activeGuests}</span>
                                                    <span className="text-[10px] text-emerald-400">Active</span>
                                                </div>
                                            </div>
                                            <div className="bg-white/5 p-3 rounded-xl border border-white/5">
                                                <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Issues</p>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-lg font-semibold text-white">{orgMetrics.maintenance}</span>
                                                    <span className="text-[10px] text-orange-400">Open</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-white/5 text-zinc-400 group-hover:text-white transition-colors">
                                            <span className="text-sm font-medium">Enter Dashboard</span>
                                            <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </div>
                                </motion.button>
                            );
                        })
                    )}
                </div>
            </div>
        </main>
    );
}
