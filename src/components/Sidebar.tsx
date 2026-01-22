"use client";

import { LayoutDashboard, Users, Wrench, MessageSquare, LogOut, Building2, ArrowLeftRight } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import clsx from "clsx";
import Cookies from "js-cookie";
import { useOrganization } from "@/context/OrganizationContext";

export default function Sidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const { organization } = useOrganization();

    const menu = [
        { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
        { label: "Guest Entries", icon: Users, href: "/dashboard/guests" },
        { label: "Maintenance", icon: Wrench, href: "/dashboard/maintenance" },
        { label: "Feedback", icon: MessageSquare, href: "/dashboard/feedback" },
    ];

    const handleLogout = () => {
        localStorage.removeItem("adminToken");
        Cookies.remove("adminToken");
        router.push("/login");
    };

    return (
        <div className="w-64 h-full cockpit-panel flex flex-col cockpit-border-right">
            <div className="p-6 border-b border-primary/20">
                <h1 className="text-2xl font-bold tracking-tighter text-primary drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]">
                    HOUSE<span className="text-white">ADMIN</span>
                </h1>

                {organization && (
                    <div className="mt-4 p-3 bg-white/5 rounded-lg border border-white/10">
                        <div className="flex items-center gap-2 text-white/50 text-xs uppercase tracking-wider mb-1">
                            <Building2 size={12} />
                            <span>Workspace</span>
                        </div>
                        <div className="text-white font-medium truncate">
                            {organization.name}
                        </div>
                    </div>
                )}
            </div>

            <nav className="flex-1 p-4 space-y-2">
                {menu.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group relative overflow-hidden",
                                isActive ? "bg-primary/10 text-primary border border-primary/30" : "text-gray-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_15px_var(--primary)]" />
                            )}
                            <item.icon size={20} className={clsx("transition-transform", isActive ? "scale-110" : "group-hover:scale-110")} />
                            <span className="font-medium tracking-wide">{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-white/10 space-y-2">
                <button
                    onClick={() => router.push("/select-organization")}
                    className="w-full flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                >
                    <ArrowLeftRight size={20} />
                    <span className="font-medium">Switch Org</span>
                </button>

                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-danger hover:bg-danger/10 rounded-lg transition-all"
                >
                    <LogOut size={20} />
                    <span className="font-medium">System Logout</span>
                </button>
            </div>
        </div>
    );
}
