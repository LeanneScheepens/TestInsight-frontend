import { API_BASE_URL } from "../../common/config/apiConfig";
import type { FlakyTest } from "../types/FlakyTest";

type FlakyTestFilters = {
    applicationId?: number | null;
    fromDate?: string;
    toDate?: string;
};

// Builds the query parameters for the selected filters.
function buildQueryParams(filters: FlakyTestFilters): string {

    const params = new URLSearchParams();

    if (filters.applicationId != null) {
        params.set("applicationId", String(filters.applicationId));
    }

    if (filters.fromDate) {
        params.set("fromDate", filters.fromDate);
    }

    if (filters.toDate) {
        params.set("toDate", filters.toDate);
    }

    return params.size > 0 ? `?${params.toString()}` : "";
}

// Retrieves potentially flaky tests for the selected filters.
export async function getPotentialFlakyTests(
    filters: FlakyTestFilters = {}
): Promise<FlakyTest[]> {

    const queryParams = buildQueryParams(filters);

    const response = await fetch(
        `${API_BASE_URL}/flakytests${queryParams}`
    );

    if (!response.ok) {
        throw new Error(
            `Could not load potentially flaky tests (${response.status})`
        );
    }

    return response.json();
}

// Retrieves flaky test information for a specific test case.
export async function getPotentialFlakyTestById(
    testCaseId: number,
    filters: Omit<FlakyTestFilters, "applicationId"> = {}
): Promise<FlakyTest[]> {

    const queryParams = buildQueryParams(filters);

    const response = await fetch(
        `${API_BASE_URL}/flakytests/${testCaseId}${queryParams}`
    );

    if (!response.ok) {
        throw new Error(
            `Could not load flaky test information (${response.status})`
        );
    }

    return response.json();
}