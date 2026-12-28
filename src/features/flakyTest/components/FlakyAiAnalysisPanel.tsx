import { useCallback } from "react";
import { useAiAnalysis } from "../../common/hooks/useAiAnalysis";
import type { FlakyAiAnalysisResponse } from "../types/FlakyAiAnalysisResponse";
import AiAnalysisContent from "../../ai/components/AiAnalysisContent";
import AiAnalysisConfirmationModal from "../../ai/components/AiAnalysisConfirmationModal";
import AiAnalysisLoading from "../../ai/components/AiAnalysisLoading";
import AiAnalysisError from "../../ai/components/AiAnalysisError";
import {
    generateFlakyAiAnalysis,
    getExistingFlakyAiAnalysis
} from "../../testDetails/services/FlakyAiAnalysisService";

interface FlakyAiAnalysisPanelProps {
    testCaseId: number;
    fromDate?: string;
    toDate?: string;
    onCancel: () => void;
}

export default function FlakyAiAnalysisPanel({
    testCaseId,
    fromDate,
    toDate,
    onCancel
}: FlakyAiAnalysisPanelProps) {

    // Retrieve an existing analysis for the selected date range.
    const getExistingAnalysis = useCallback(
        (id: number) =>
            getExistingFlakyAiAnalysis(id, {
                fromDate,
                toDate
            }),
        [fromDate, toDate]
    );

    // Generate an analysis for the selected date range.
    const generateAnalysis = useCallback(
        (id: number, confirmGeneration: boolean) =>
            generateFlakyAiAnalysis(id, confirmGeneration, {
                fromDate,
                toDate
            }),
        [fromDate, toDate]
    );

    // Manage the flakiness analysis workflow.
    const {
        analysis,
        loading,
        generating,
        error,
        showConfirmation,
        handleGenerateAnalysis,
    } = useAiAnalysis<FlakyAiAnalysisResponse>({
        id: testCaseId,
        getExistingAnalysis,
        generateAnalysis,
    });

    // Display a loading indicator.
    if (loading || generating) {
        return <AiAnalysisLoading generating={generating} />;
    }

    // Display an error when the request fails.
    if (error) {
        return (
            <AiAnalysisError
                error={error}
                onCancel={onCancel}
            />
        );
    }

    // Request explicit confirmation before consuming AI credits.
    if (showConfirmation) {
        return (
            <AiAnalysisConfirmationModal
                analysisType="flakiness"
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