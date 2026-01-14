export const STRAPI_URL = process.env.NEXT_PUBLIC_STRAPI_URL || "http://localhost:1337";

// Helper for authorized fetches
export async function authFetch(url: string, options: RequestInit = {}) {
    const token = localStorage.getItem("adminToken");

    if (!token) {
        throw new Error("Unauthorized");
    }

    const res = await fetch(`${STRAPI_URL}${url}`, {
        ...options,
        headers: {
            ...options.headers,
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
        }
    });

    if (res.status === 401 || res.status === 403) {
        window.location.href = "/login";
        return null;
    }

    return res.json();
}

export async function login(identifier: string, password: string) {
    const res = await fetch(`${STRAPI_URL}/api/auth/local`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
    });

    if (!res.ok) throw new Error("Login failed");
    return res.json();
}

export async function fetchStats() {
    // Parallel fetching for dashboard stats
    try {
        const [visits, maintenance, feedback] = await Promise.all([
            authFetch("/api/visit-logs?pagination[limit]=1000"),
            authFetch("/api/maintenance-requests?pagination[limit]=1000"),
            authFetch("/api/feedbacks?pagination[limit]=1000")
        ]);

        return {
            visits: visits?.data || [],
            maintenance: maintenance?.data || [],
            feedback: feedback?.data || []
        };
    } catch (e) {
        console.error(e);
        return { visits: [], maintenance: [], feedback: [] };
    }
}
