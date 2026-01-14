"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/api";
import { MessageSquare, Star, Archive, Check } from "lucide-react";
import clsx from "clsx";

export default function FeedbackManagement() {
    const [feedbacks, setFeedbacks] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadFeedbacks = async () => {
        setLoading(true);
        const res = await authFetch("/api/feedbacks?sort=createdAt:desc&pagination[limit]=100");
        if (res?.data) setFeedbacks(res.data);
        setLoading(false);
    };

    useEffect(() => {
        loadFeedbacks();
    }, []);

    const updateStatus = async (documentId: string, newStatus: string) => {
        try {
            const token = localStorage.getItem("adminToken");
            await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"}/api/feedbacks/${documentId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ data: { status: newStatus } })
            });
            loadFeedbacks();
        } catch (e) {
            alert("Failed to update status");
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white tracking-widest uppercase flex items-center gap-2">
                <MessageSquare /> Feedback Review
            </h1>

            <div className="space-y-4">
                {feedbacks.map((item: any) => (
                    <div key={item.id} className={clsx(
                        "cockpit-panel p-6 rounded-xl border border-white/5 flex flex-col md:flex-row gap-6 transition-all hover:bg-white/5",
                        item.status === "archived" ? "opacity-50" : "opacity-100"
                    )}>
                        <div className="flex flex-col items-center justify-center w-24 border-r border-white/10 pr-6">
                            <div className="text-4xl font-bold text-white mb-1">{item.rating}</div>
                            <div className="flex gap-1">
                                {[...Array(5)].map((_, i) => (
                                    <Star key={i} size={12} className={i < item.rating / 2 ? "fill-secondary text-secondary" : "text-gray-700"} />
                                ))}
                            </div>
                            <span className="text-xs text-gray-500 mt-2">{item.sentiment}</span>
                        </div>

                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h3 className="text-sm text-gray-400 mb-2 uppercase tracking-wide">Customer Suggestion</h3>
                                <span className={clsx(
                                    "text-xs px-2 py-1 rounded uppercase font-bold",
                                    item.status === "new" ? "bg-primary/20 text-primary" : "bg-white/10 text-gray-500"
                                )}>{item.status}</span>
                            </div>
                            <p className="text-white text-lg font-light leading-relaxed">
                                {item.suggestion}
                            </p>
                            <div className="mt-4 text-xs text-gray-500 font-mono">
                                Received: {new Date(item.createdAt).toLocaleString()}
                            </div>
                        </div>

                        <div className="flex flex-col justify-center gap-2 pl-6 border-l border-white/10">
                            {item.status === 'new' && (
                                <button
                                    onClick={() => updateStatus(item.documentId, 'reviewed')}
                                    className="p-3 bg-secondary/10 hover:bg-secondary/20 text-secondary rounded-lg transition-colors"
                                    title="Mark Reviewed"
                                >
                                    <Check size={20} />
                                </button>
                            )}
                            {item.status !== 'archived' && (
                                <button
                                    onClick={() => updateStatus(item.documentId, 'archived')}
                                    className="p-3 bg-white/5 hover:bg-danger/10 hover:text-danger text-gray-400 rounded-lg transition-colors"
                                    title="Archive"
                                >
                                    <Archive size={20} />
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
