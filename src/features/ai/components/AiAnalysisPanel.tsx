import { useAiAnalysis } from "../../common/hooks/useAiAnalysis";
import {
    getExistingAiAnalysis,
    generateAiAnalysis,
} from "../services/AiAnalysisService";
import type { AiAnalysisResponse } from "../types/AiAnalysisResponse";
import AiAnalysisContent from "./AiAnalysisContent";
import AiAnalysisConfirmationModal from "./AiAnalysisConfirmationModal";
import AiAnalysisLoading from "./AiAnalysisLoading";
import AiAnalysisError from "./AiAnalysisError";

type AiAnalysisPanelProps = {
    testResultId: number;
    onCancel: () => void;
};

export default function AiAnalysisPanel({
    testResultId,
    onCancel,
}: AiAnalysisPanelProps) {

    // Manage the AI analysis workflow using the reusable hook.
    const {
        analysis,
        loading,
        generating,
        error,
        showConfirmation,
        handleGenerateAnalysis,
    } = useAiAnalysis<AiAnalysisResponse>({
        id: testResultId,
        getExistingAnalysis: getExistingAiAnalysis,
        generateAnalysis: generateAiAnalysis,
    });

    // Display a loading indicator while retrieving or generating an analysis.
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