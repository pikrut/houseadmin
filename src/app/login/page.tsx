"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, User } from "lucide-react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import { login } from "@/lib/api";

export default function LoginPage() {
    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const data = await login(identifier, password);
            localStorage.setItem("adminToken", data.jwt);
            localStorage.setItem("userName", data.user.username);
            Cookies.set("adminToken", data.jwt);
            router.push("/select-organization");
        } catch (err) {
            setError("Invalid credentials. Access Denied.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden">

            {/* Background Grid */}
            <div className="absolute inset-0 z-0 opacity-20"
                style={{ backgroundImage: 'linear-gradient(#00f0ff 1px, transparent 1px), linear-gradient(90deg, #00f0ff 1px, transparent 1px)', backgroundSize: '40px 40px' }}
            />

            <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="relative z-10 w-full max-w-md"
            >
                <div className="cockpit-panel p-8 rounded-2xl border-t-2 border-primary">
                    <div className="text-center mb-10">
                        <div className="inline-flex items-center justify-center p-4 rounded-full bg-primary/10 text-primary mb-4 shadow-[0_0_30px_rgba(0,240,255,0.3)]">
                            <Lock size={32} />
                        </div>
                        <h1 className="text-3xl font-bold tracking-tight text-white">SYSTEM <span className="text-primary">ACCESS</span></h1>
                        <p className="text-gray-400 mt-2 text-sm uppercase tracking-widest">Authorized Personnel Only</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-primary ml-1">Admin ID</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="text"
                                    value={identifier}
                                    onChange={e => setIdentifier(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder-gray-600 font-mono"
                                    placeholder="admin@houselogger.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs uppercase tracking-wider text-primary ml-1">Passkey</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    className="w-full bg-black/40 border border-white/10 rounded-lg py-3 pl-12 pr-4 text-white focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all placeholder-gray-600 font-mono"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 bg-danger/10 border border-danger/20 rounded-lg text-danger text-sm text-center">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary/10 border border-primary text-primary hover:bg-primary hover:text-black font-bold tracking-widest uppercase rounded-lg transition-all shadow-[0_0_20px_rgba(0,240,255,0.1)] hover:shadow-[0_0_40px_rgba(0,240,255,0.4)] disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? "Authenticating..." : "Initialize Session"}
                        </button>
                    </form>
                </div>
            </motion.div>
        </div>
    );
}
