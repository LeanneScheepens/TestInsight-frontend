import { API_BASE_URL } from "../../common/config/apiConfig";
import type { AiAnalysisResponse } from "../types/AiAnalysisResponse";

// Retrieves an existing analysis without consuming AI credits.
export async function getExistingAiAnalysis(
    testResultId: number
): Promise<AiAnalysisResponse | null> {

    const response = await fetch(
        `${API_BASE_URL}/ai/analysis/${testResultId}`
    );

    // No analysis has been generated yet.
    if (response.status === 204) {
        return null;
    }

    if (!response.ok) {
        throw new Error(
            `Failed to retrieve AI analysis (${response.status})`
        );
    }

    return response.json();
}

// Generates an analysis after explicit user confirmation.
export async function generateAiAnalysis(
    testResultId: number,
    confirmGeneration: boolean
): Promise<AiAnalysisResponse> {

    const response = await fetch(
        `${API_BASE_URL}/ai/analysis/${testResultId}?confirmGeneration=${confirmGeneration}`,
        {
            method: "POST",
        }
    );

    if (response.status === 409) {
        throw new Error(
            "Confirmation is required to generate an AI analysis."
        );
    }

    if (response.status === 502) {
        throw new Error(
            "The AI service is currently unavailable. Please try again later."
        );
    }

    if (!response.ok) {
        throw new Error(
            `Failed to generate AI analysis (${response.status})`
        );
    }

    return response.json();
}