"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";

interface LoadingContextType {
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;
    progress: number;
    setProgress: (progress: number) => void;
    /** True once the preloader has started leaving — content animations should only run after this. */
    showContent: boolean;
    setShowContent: (show: boolean) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
    const [isLoading, setIsLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [showContent, setShowContent] = useState(false);

    return (
        <LoadingContext.Provider value={{ isLoading, setIsLoading, progress, setProgress, showContent, setShowContent }}>
            {children}
        </LoadingContext.Provider>
    );
}

export function useLoading() {
    const context = useContext(LoadingContext);
    if (context === undefined) {
        throw new Error("useLoading must be used within a LoadingProvider");
    }
    return context;
}
