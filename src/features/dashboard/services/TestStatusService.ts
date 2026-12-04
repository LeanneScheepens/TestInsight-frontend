import { API_BASE_URL } from "../../common/config/apiConfig";
import type { TestStatusCount } from "../types/TestStatusCount";
import type { TestStatusTrend } from "../types/TestStatusTrend";

export async function getLatestTestStatusCounts(
    applicationId: number | null
): Promise<TestStatusCount[]> {
    const query = applicationId === null ? "" : `?applicationId=${applicationId}`;
    const response = await fetch(`${API_BASE_URL}/testresults/latestStatus${query}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch test status counts (${response.status})`);
    }

    return response.json();
}

export async function getStatusTrendCount(
    applicationId: number | null
): Promise<TestStatusTrend[]> {
    const query = applicationId === null ? "" : `?applicationId=${applicationId}`;
    const response = await fetch(`${API_BASE_URL}/testresults/statusTrend${query}`);

    if (!response.ok) {
        throw new Error(`Failed to fetch test status trend (${response.status})`);
    }

    return response.json();
}