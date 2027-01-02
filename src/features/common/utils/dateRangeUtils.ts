import type { DateRange } from "../types/TestResultFilterTypes";

// Converts a selected calendar date range into ISO timestamps.
export function toTimestampDateRange({
    from,
    to,
}: DateRange): DateRange {

    const start = from ? new Date(from.length === 10
        ? `${from}T00:00:00`
        : from) : null;

    const end = to ? new Date(to.length === 10
        ? `${to}T00:00:00`
        : to) : null;

    // Include the entire end date for date-only filters.
    if (end && to.length === 10) {
        end.setDate(end.getDate() + 1);
    }

    return {
        from: start?.toISOString() ?? "",
        to: end?.toISOString() ?? "",
    };
}
export function formatDateTime(value: string): string {
    const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(value);
    const date = new Date(hasTimezone ? value : `${value}Z`);

    return new Intl.DateTimeFormat("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(date).replace(",", "");
}

export function toLocalDateString(value: string): string {
    if (!value) {
        return "";
    }

    const date = new Date(value);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

export function isValidDateRange({ from, to }: DateRange): boolean {
    const start = new Date(from).getTime();
    const end = new Date(to).getTime();

    return Number.isFinite(start)
        && Number.isFinite(end)
        && start < end;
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