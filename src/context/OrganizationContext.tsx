"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";

interface Organization {
    id: number;
    documentId?: string;
    name: string;
    slug: string;
    description?: string;
}

interface OrganizationContextType {
    organization: Organization | null;
    setOrganization: (org: Organization) => void;
    userOrganizations: Organization[];
    setUserOrganizations: (orgs: Organization[]) => void;
    clearOrganization: () => void;
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined);

export function OrganizationProvider({ children }: { children: ReactNode }) {
    const [organization, setOrganizationState] = useState<Organization | null>(null);
    const [userOrganizations, setUserOrganizations] = useState<Organization[]>([]);
    const router = useRouter();

    // Load from localStorage on mount
    useEffect(() => {
        const storedOrg = localStorage.getItem("selectedOrganization");
        if (storedOrg) {
            setOrganizationState(JSON.parse(storedOrg));
        }
    }, []);

    const setOrganization = (org: Organization) => {
        setOrganizationState(org);
        localStorage.setItem("selectedOrganization", JSON.stringify(org));
    };

    const clearOrganization = () => {
        setOrganizationState(null);
        localStorage.removeItem("selectedOrganization");
    };

    return (
        <OrganizationContext.Provider
            value={{
                organization,
                setOrganization,
                userOrganizations,
                setUserOrganizations,
                clearOrganization,
            }}
        >
            {children}
        </OrganizationContext.Provider>
    );
}

export function useOrganization() {
    const context = useContext(OrganizationContext);
    if (context === undefined) {
        throw new Error("useOrganization must be used within an OrganizationProvider");
    }
    return context;
}
