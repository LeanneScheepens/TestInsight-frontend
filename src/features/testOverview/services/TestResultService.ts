import { API_BASE_URL } from "../../common/config/apiConfig";
import type { DateRange } from "../../common/types/TestResultFilterTypes";
import type { TestOverview } from "../types/TestOverview";

export async function getLatestTestResults(
    applicationId: number | null,
    { from, to }: DateRange
): Promise<TestOverview[]> {
        const params = new URLSearchParams(); if (applicationId !== null) {
        params.set("applicationId", String(applicationId));
    }
    if (from) {
        params.set("from", from);
    }
    if (to) {
        params.set("to", to);
    }

    const query = params.toString();
    const response = await fetch(`${API_BASE_URL}/testresults/testOverview${query ? `?${query}` : ""}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch test results (${response.status})`);
    }

    return response.json();
}