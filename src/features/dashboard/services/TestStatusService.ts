import { API_BASE_URL } from "../../common/config/apiConfig";
import type { DateRange } from "../../common/types/TestResultFilterTypes";
import type { TestStatusCount } from "../types/TestStatusCount";
import type { TestStatusTrend } from "../types/TestStatusTrend";
import type { NotPassedRate } from "../types/NotPassedRate";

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

export async function getNotPassedRate(
    applicationId: number | null,
    { from, to }: DateRange
): Promise<NotPassedRate[]> {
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
    const url = `${API_BASE_URL}/testresults/notPassedRates${query ? `?${query}` : ""}`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Failed to fetch not passed rates");
    }

    return response.json();
}