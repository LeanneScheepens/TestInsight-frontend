import type { DateRange } from "../types/TestResultFilterTypes";

// Converts a selected calendar date range into ISO timestamps.
export function toTimestampDateRange({
    from,
    to,
}: DateRange): DateRange {

    const start = from
        ? new Date(`${from}T00:00:00`)
        : null;

    const end = to
        ? new Date(`${to}T00:00:00`)
        : null;

    // Include the entire selected end date.
    if (end) {
        end.setDate(end.getDate() + 1);
    }

    return {
        from: start?.toISOString() ?? "",
        to: end?.toISOString() ?? "",
    };
}

// Creates a rolling date range based on the selected period.
export function createRollingDateRange(
    period: "24h" | "30d"
): DateRange {

    const end = new Date();

    const hours =
        period === "24h" ? 24 : 30 * 24;

    const start = new Date(
        end.getTime() - hours * 60 * 60 * 1000
    );

    return {
        from: start.toISOString(),
        to: end.toISOString(),
    };
}