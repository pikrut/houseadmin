"use client";

import Sidebar from "@/components/Sidebar";
import { useOrganization } from "@/context/OrganizationContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const { organization } = useOrganization();
    const router = useRouter();

    useEffect(() => {
        if (!organization) {
            router.push("/select-organization");
        }
    }, [organization, router]);

    if (!organization) return null;

    return (
        <div className="flex h-screen bg-[#02020a] overflow-hidden">
            <Sidebar />
            <main className="flex-1 overflow-auto relative">
                {/* Decorative Grid Overlay */}
                <div className="absolute inset-0 z-0 pointer-events-none opacity-10"
                    style={{ backgroundImage: 'linear-gradient(#1a1a40 1px, transparent 1px), linear-gradient(90deg, #1a1a40 1px, transparent 1px)', backgroundSize: '60px 60px' }}
                />

                <div className="relative z-10 p-8 h-full">
                    {children}
                </div>
            </main>
        </div>
    );
}
