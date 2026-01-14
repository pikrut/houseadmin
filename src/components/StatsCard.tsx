"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { ReactNode } from "react";

interface StatsCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    trend?: string;
    color?: "primary" | "secondary" | "success" | "warning" | "danger";
}

export default function StatsCard({ title, value, icon, trend, color = "primary" }: StatsCardProps) {
    const colorClasses = {
        primary: "text-primary border-primary/30 shadow-[0_0_20px_rgba(0,240,255,0.1)]",
        secondary: "text-secondary border-secondary/30 shadow-[0_0_20px_rgba(112,0,255,0.1)]",
        success: "text-success border-success/30 shadow-[0_0_20px_rgba(0,255,157,0.1)]",
        warning: "text-warning border-warning/30 shadow-[0_0_20px_rgba(255,184,0,0.1)]",
        danger: "text-danger border-danger/30 shadow-[0_0_20px_rgba(255,0,85,0.1)]",
    };

    return (
        <motion.div
            whileHover={{ y: -5 }}
            className={clsx(
                "cockpit-panel p-6 rounded-xl border relative overflow-hidden group transition-all",
                colorClasses[color]
            )}
        >
            <div className="flex items-start justify-between">
                <div>
                    <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-2">{title}</h3>
                    <div className="text-4xl font-bold font-mono tracking-tight text-white mb-2">
                        {value}
                    </div>
                    {trend && (
                        <div className="text-xs font-mono opacity-70">
                            {trend}
                        </div>
                    )}
                </div>
                <div className={clsx("p-3 rounded-lg bg-white/5", `text-${color}`)}>
                    {icon}
                </div>
            </div>

            {/* Background Decor */}
            <div className={clsx(
                "absolute -bottom-10 -right-10 w-32 h-32 rounded-full opacity-10 blur-2xl transition-transform group-hover:scale-150",
                `bg-${color}`
            )} />
        </motion.div>
    );
}
