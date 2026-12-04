import { API_BASE_URL } from "../../common/config/apiConfig";
import type { TestOverview } from "../types/TestOverview";

export async function getLatestTestResults(
    applicationId: number | null
): Promise<TestOverview[]> {
    const query = applicationId === null ? "" : `?applicationId=${applicationId}`;
    const response = await fetch(`${API_BASE_URL}/testresults/testOverview${query}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch test results (${response.status})`);
    }

    return response.json();
}