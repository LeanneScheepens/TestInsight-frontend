import { API_BASE_URL } from "../../common/config/apiConfig";
import type { FlakyAiAnalysisResponse } from "../../flakyTest/types/FlakyAiAnalysisResponse";

type FlakyAiAnalysisFilters = {
    fromDate?: string;
    toDate?: string;
};

// Builds query parameters for the selected analysis period.
function buildQueryParams(
    filters: FlakyAiAnalysisFilters
): URLSearchParams {

    const params = new URLSearchParams();

    if (filters.fromDate) {
        params.set("fromDate", filters.fromDate);
    }

    if (filters.toDate) {
        params.set("toDate", filters.toDate);
    }

    return params;
}

// Retrieves an existing flakiness analysis without consuming AI credits.
export async function getExistingFlakyAiAnalysis(
    testCaseId: number,
    filters: FlakyAiAnalysisFilters = {}
): Promise<FlakyAiAnalysisResponse | null> {

    const params = buildQueryParams(filters);
    const query = params.toString();

    const response = await fetch(
        `${API_BASE_URL}/ai/flaky-analysis/${testCaseId}${query ? `?${query}` : ""}`
    );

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

// Generates a flakiness analysis after explicit user confirmation.
export async function generateFlakyAiAnalysis(
    testCaseId: number,
    confirmGeneration: boolean,
    filters: FlakyAiAnalysisFilters = {}
): Promise<FlakyAiAnalysisResponse> {

    const params = buildQueryParams(filters);

    params.set(
        "confirmGeneration",
        String(confirmGeneration)
    );

    const response = await fetch(
        `${API_BASE_URL}/ai/flaky-analysis/${testCaseId}?${params.toString()}`,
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