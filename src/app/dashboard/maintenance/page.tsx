"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/api";
import { Wrench, CheckCircle, Clock, AlertCircle } from "lucide-react";
import clsx from "clsx";

export default function MaintenanceManagement() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    const loadRequests = async () => {
        setLoading(true);
        const res = await authFetch("/api/maintenance-requests?sort=createdAt:desc&pagination[limit]=100");
        if (res?.data) setRequests(res.data);
        setLoading(false);
    };

    useEffect(() => {
        loadRequests();
    }, []);

    const updateStatus = async (documentId: string, newStatus: string) => {
        try {
            const token = localStorage.getItem("adminToken");
            await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"}/api/maintenance-requests/${documentId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ data: { status: newStatus } })
            });
            loadRequests();
        } catch (e) {
            alert("Failed to update status");
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'open': return "text-warning border-warning/30 bg-warning/10";
            case 'in_progress': return "text-primary border-primary/30 bg-primary/10";
            case 'resolved': return "text-success border-success/30 bg-success/10";
            default: return "text-gray-500";
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold text-white tracking-widest uppercase flex items-center gap-2">
                <Wrench /> Maintenance Tickets
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {requests.map((req: any) => (
                    <div key={req.id} className="cockpit-panel p-6 rounded-xl border border-white/5 relative">
                        <div className="flex justify-between items-start mb-4">
                            <span className={clsx("px-2 py-1 rounded text-xs uppercase font-bold border", getStatusColor(req.status))}>
                                {req.status.replace("_", " ")}
                            </span>
                            <span className="text-xs text-gray-500 font-mono">
                                {new Date(req.createdAt).toLocaleDateString()}
                            </span>
                        </div>

                        <h3 className="text-lg font-bold text-white mb-1 uppercase text-orange-400">{req.category}</h3>
                        <p className="text-gray-400 text-sm mb-4 line-clamp-3">{req.description}</p>

                        {req.roomNumber && (
                            <div className="text-xs text-gray-500 mb-4 bg-white/5 inline-block px-2 py-1 rounded">
                                Room: {req.roomNumber}
                            </div>
                        )}

                        <div className="flex gap-2 mt-4 pt-4 border-t border-white/10">
                            {req.status !== 'open' && (
                                <button onClick={() => updateStatus(req.documentId, 'open')} className="flex-1 py-2 text-xs bg-warning/10 hover:bg-warning/20 text-warning rounded">
                                    Re-Open
                                </button>
                            )}
                            {req.status !== 'in_progress' && req.status !== 'resolved' && (
                                <button onClick={() => updateStatus(req.documentId, 'in_progress')} className="flex-1 py-2 text-xs bg-primary/10 hover:bg-primary/20 text-primary rounded">
                                    Start Work
                                </button>
                            )}
                            {req.status !== 'resolved' && (
                                <button onClick={() => updateStatus(req.documentId, 'resolved')} className="flex-1 py-2 text-xs bg-success/10 hover:bg-success/20 text-success rounded">
                                    Resolve
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
