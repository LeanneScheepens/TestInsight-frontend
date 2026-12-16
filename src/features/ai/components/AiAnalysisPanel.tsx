import { useEffect, useRef, useState } from "react";
import {
    getExistingAiAnalysis,
    generateAiAnalysis,
} from "../services/AiAnalysisService";
import type { AiAnalysisResponse } from "../types/AiAnalysisResponse";
import AiAnalysisContent from "./AiAnalysisContent";
import AiAnalysisConfirmationModal from "./AiAnalysisConfirmationModal";

type AiAnalysisPanelProps = {
    testResultId: number;
    onCancel: () => void;
};

export default function AiAnalysisPanel({
    testResultId,
    onCancel,
}: AiAnalysisPanelProps) {

    const [analysis, setAnalysis] =
        useState<AiAnalysisResponse | null>(null);

    const [loading, setLoading] = useState(true);

    const [generating, setGenerating] = useState(false);

    const [error, setError] = useState<string | null>(null);

    const [showConfirmation, setShowConfirmation] = useState(false);

    // Prevent multiple generation requests from repeated clicks.
    const generationInProgress = useRef(false);

    // Check whether an analysis already exists.
    useEffect(() => {

        let cancelled = false;

        async function fetchAnalysis() {

            try {
                const result = await getExistingAiAnalysis(testResultId);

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

    }, [testResultId]);

    // Generate an analysis after explicit user confirmation.
    async function handleGenerateAnalysis() {

        if (generationInProgress.current) {
            return;
        }

        generationInProgress.current = true;

        setShowConfirmation(false);
        setGenerating(true);
        setError(null);

        try {
            const result = await generateAiAnalysis(
                testResultId,
                true
            );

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

    // Display a loading indicator while retrieving or generating an analysis.
    if (loading || generating) {
        return (
            <div
                role="status"
                className="flex flex-col items-center justify-center
                    gap-4 rounded-xl border border-border bg-white p-12"
            >
                <div className="h-8 w-8 animate-spin rounded-full
                    border-2 border-blue-200 border-t-blue-600" />

                <p className="text-sm font-medium text-secondary">
                    {generating
                        ? "Generating AI analysis..."
                        : "Retrieving AI analysis..."}
                </p>

                {generating && (
                    <p className="text-xs text-secondary">
                        This may take a few seconds.
                    </p>
                )}
            </div>
        );
    }

    // Display an error when the request fails.
    if (error) {
        return (
            <div
                role="alert"
                className="rounded-xl border border-red-200
                    bg-red-50 p-5"
            >
                <p className="text-sm text-red-800">
                    {error}
                </p>

                <button
                    type="button"
                    onClick={onCancel}
                    className="mt-3 cursor-pointer text-sm
                        font-medium text-red-800 hover:underline"
                >
                    Back to test details
                </button>
            </div>
        );
    }

    // Ask for confirmation before consuming AI credits.
    if (showConfirmation) {
        return (
            <AiAnalysisConfirmationModal
                onConfirm={handleGenerateAnalysis}
                onCancel={onCancel}
            />
        );
    }

    // Display the existing or newly generated analysis.
    if (analysis) {
        return <AiAnalysisContent analysis={analysis} />;
    }

    return null;
}