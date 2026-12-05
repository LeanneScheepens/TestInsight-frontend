import { API_BASE_URL } from "../../common/config/apiConfig";
import type { DateRange } from "../../common/types/TestResultDateRange";
import type { TestStatusCount } from "../types/TestStatusCount";
import type { TestStatusTrend } from "../types/TestStatusTrend";

export async function getLatestTestStatusCounts(
    applicationId: number | null,
    { from, to }: DateRange
): Promise<TestStatusCount[]> {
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
    const response = await fetch(
        `${API_BASE_URL}/testresults/latestStatus${query ? `?${query}` : ""}`
    );

    if (!response.ok) {
        throw new Error("Failed to fetch latest test status counts");
    }

    return response.json();
}

export async function getStatusTrendCount(
    applicationId: number | null,
    { from, to }: DateRange
): Promise<TestStatusTrend[]> {
    const params = new URLSearchParams();

    if (applicationId !== null) {
        params.set("applicationId", String(applicationId));
    }

    if (from) {
        params.set("from", from);
    }

    if (to) {
        params.set("to", to);
    }

    const query = params.toString();
    const url = `${API_BASE_URL}/testresults/statusTrend${query ? `?${query}` : ""}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Failed to fetch test status trend");
    }

    return response.json();
}