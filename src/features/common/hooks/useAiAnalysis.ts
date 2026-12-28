import { useEffect, useRef, useState } from "react";

type UseAiAnalysisProps<T> = {
    id: number;
    getExistingAnalysis: (id: number) => Promise<T | null>;
    generateAnalysis: (
        id: number,
        confirmGeneration: boolean
    ) => Promise<T>;
};

export function useAiAnalysis<T>({
    id,
    getExistingAnalysis,
    generateAnalysis,
}: UseAiAnalysisProps<T>) {

    const [analysis, setAnalysis] = useState<T | null>(null);
    const [loading, setLoading] = useState(true);
    const [generating, setGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const generationInProgress = useRef(false);

    // Retrieve an existing analysis without consuming AI credits.
    useEffect(() => {

        let cancelled = false;

        async function fetchAnalysis() {

            setLoading(true);
            setAnalysis(null);
            setError(null);
            setShowConfirmation(false);

            try {
                const result = await getExistingAnalysis(id);

                if (!cancelled) {
                    if (result) {
                        setAnalysis(result);
                    } else {
                        setShowConfirmation(true);
                    }
                }

            } catch (error) {

                if (!cancelled) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to retrieve AI analysis."
                    );
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        }

        void fetchAnalysis();

        return () => {
            cancelled = true;
        };

    }, [id, getExistingAnalysis]);

    // Generate an analysis only after explicit user confirmation.
    async function handleGenerateAnalysis() {

        if (!showConfirmation || generationInProgress.current) {
            return;
        }

        generationInProgress.current = true;

        setShowConfirmation(false);
        setGenerating(true);
        setError(null);

        try {
            const result = await generateAnalysis(id, true);

            setAnalysis(result);

        } catch (error) {

            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to generate AI analysis."
            );

        } finally {

            generationInProgress.current = false;
            setGenerating(false);
        }
    }

    return {
        analysis,
        loading,
        generating,
        error,
        showConfirmation,
        handleGenerateAnalysis,
    };
}