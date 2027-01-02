import type { DateRange } from "../types/TestResultFilterTypes";
import { formatDateTime } from "../utils/dateRangeUtils";

type TestResultsEmptyStateProps = {
    dateRange: DateRange;
};

export default function TestResultsEmptyState({
    dateRange,
}: TestResultsEmptyStateProps) {

    const { from, to } = dateRange;
    const hasDateFilter = Boolean(from && to);

    return (
        <div className="flex flex-col items-center bg-white px-6 py-10 text-center">

            <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-8"
                >
                    <rect x="3" y="5" width="18" height="16" rx="2" />
                    <path d="M16 3v4M8 3v4M3 10h18" />
                    <path d="m9 13 6 6m0-6-6 6" />
                </svg>
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
                {hasDateFilter
                    ? "No tests were executed in the selected period"
                    : "No test results available"}
            </h3>

            {hasDateFilter && (
                <p className="mt-2 text-sm text-slate-600">
                    No test results found between{" "}
                    <strong>{formatDateTime(from)}</strong>
                    {" "}and{" "}
                    <strong>{formatDateTime(to)}</strong>.
                </p>
            )}

            <p className="mt-2 text-sm text-slate-600">
                Try adjusting the date range or application filter.
            </p>

        </div>
    );
}