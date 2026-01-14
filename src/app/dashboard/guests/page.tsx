"use client";

import { useEffect, useState } from "react";
import { authFetch } from "@/lib/api";
import { LogOut, Search, Clock, CheckCircle } from "lucide-react";
import clsx from "clsx";

export default function GuestManagement() {
    const [guests, setGuests] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);

    const loadGuests = async () => {
        setLoading(true);
        const res = await authFetch("/api/visit-logs?sort=checkInTime:desc&pagination[limit]=100");
        if (res?.data) setGuests(res.data);
        setLoading(false);
    };

    useEffect(() => {
        loadGuests();
    }, []);

    const handleCheckout = async (id: string, documentId: string) => {
        if (!confirm("Confirm manual checkout for this guest?")) return;

        try {
            const token = localStorage.getItem("adminToken");
            await fetch(`${process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337"}/api/visit-logs/${documentId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    data: {
                        status: "completed",
                        checkOutTime: new Date().toISOString()
                    }
                })
            });
            loadGuests();
        } catch (e) {
            alert("Failed to checkout");
        }
    };

    const filtered = guests.filter((g: any) =>
        g.firstName.toLowerCase().includes(search.toLowerCase()) ||
        g.lastName.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white tracking-widest uppercase flex items-center gap-2">
                    <UsersIcon /> Guest Logs
                </h1>
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <input
                        placeholder="Search personnel..."
                        className="w-full bg-black/40 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:border-primary outline-none"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="cockpit-panel rounded-xl overflow-hidden border border-white/5">
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
                        <tr>
                            <th className="p-4">Guest Name</th>
                            <th className="p-4">Purpose</th>
                            <th className="p-4">Room / Detail</th>
                            <th className="p-4">Time In</th>
                            <th className="p-4">Time Out</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-sm text-gray-300">
                        {filtered.map((guest: any) => (
                            <tr key={guest.id} className="hover:bg-white/5 transition-colors">
                                <td className="p-4 font-medium text-white">{guest.firstName} {guest.lastName}</td>
                                <td className="p-4">
                                    <span className="px-2 py-1 rounded-md bg-white/10 text-xs">{guest.purposeType}</span>
                                </td>
                                <td className="p-4 text-gray-400">{guest.roomNumber || guest.purposeDetail || "-"}</td>
                                <td className="p-4 font-mono text-xs">{new Date(guest.checkInTime).toLocaleString()}</td>
                                <td className="p-4 font-mono text-xs">
                                    {guest.checkOutTime ? new Date(guest.checkOutTime).toLocaleTimeString() : "-"}
                                </td>
                                <td className="p-4">
                                    <span className={clsx(
                                        "px-2 py-1 rounded text-xs font-bold uppercase",
                                        guest.status === "active" ? "bg-success/20 text-success" : "bg-gray-800 text-gray-500"
                                    )}>
                                        {guest.status}
                                    </span>
                                </td>
                                <td className="p-4">
                                    {guest.status === "active" && (
                                        <button
                                            onClick={() => handleCheckout(guest.id, guest.documentId)}
                                            className="p-2 hover:bg-danger/20 text-danger rounded transition-colors"
                                            title="Force Checkout"
                                        >
                                            <LogOut size={16} />
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {filtered.length === 0 && <div className="p-8 text-center text-gray-500">No records found.</div>}
            </div>
        </div>
    );
}

function UsersIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-users"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
    )
}
