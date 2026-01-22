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

export async function fetchCurrentUser() {
    const user = await authFetch("/api/users/me");
    if (!user) return null;

    try {
        // Fetch organizations where this user is a member
        // Strapi 5 uses documentId for relations filtering
        const orgsRes = await authFetch(`/api/organizations?filters[users][documentId][$eq]=${user.documentId}`);
        if (orgsRes && orgsRes.data) {
            user.organizations = orgsRes.data;
        } else {
            user.organizations = [];
        }
    } catch (e) {
        console.error("Failed to fetch user organizations", e);
        user.organizations = [];
    }

    return user;
}

export async function fetchOrgMetrics(orgDocumentId: string) {
    try {
        // Parallel fetch for counts/data
        const [guestsRes, defectsRes, feedbackRes] = await Promise.all([
            authFetch(`/api/visit-logs?filters[organization][documentId][$eq]=${orgDocumentId}&filters[status][$eq]=active&pagination[pageSize]=1`),
            authFetch(`/api/maintenance-requests?filters[organization][documentId][$eq]=${orgDocumentId}&filters[status][$ne]=resolved&pagination[pageSize]=1`),
            authFetch(`/api/feedbacks?filters[organization][documentId][$eq]=${orgDocumentId}&fields[0]=rating&pagination[limit]=50`)
        ]);

        // Calculate Average Rating
        const ratings = feedbackRes?.data?.map((f: any) => f.rating) || [];
        const avgRating = ratings.length
            ? (ratings.reduce((a: number, b: number) => a + b, 0) / ratings.length).toFixed(1)
            : "N/A";

        return {
            activeGuests: guestsRes?.meta?.pagination?.total || 0,
            maintenance: defectsRes?.meta?.pagination?.total || 0,
            rating: avgRating
        };
    } catch (e) {
        console.error("Failed to fetch metrics for org", orgDocumentId, e);
        return { activeGuests: 0, maintenance: 0, rating: "-" };
    }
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
