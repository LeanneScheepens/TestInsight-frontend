import { API_BASE_URL } from "../../common/config/apiConfig";
import type { ApplicationDisplayer } from "../types/FilterBarProps";
import type { TestResultDateRange } from "../types/TestResultDateRange";

export async function getApplications(): Promise<ApplicationDisplayer["applications"]> {
    const response = await fetch(`${API_BASE_URL}/testresults/applications`);
    if (!response.ok) {
        throw new Error("Failed to fetch applications");
    }
    return response.json();
}

export async function getTestResultDateRange(   applicationId: number | null = null): Promise<TestResultDateRange> {
    
    const query = applicationId === null
        ? ""
        : `?applicationId=${applicationId}`;
    const response = await fetch(`${API_BASE_URL}/testresults/dateRange${query}`);
    if (!response.ok) {
        throw new Error("Failed to fetch test result date range");
    }
    return response.json();
}