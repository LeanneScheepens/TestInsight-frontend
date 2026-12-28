import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { STATUS_COLORS } from "../common/constants/statusColors";
import { useFetchData } from "../common/hooks/useFetchData";
import { getTestDetailsById } from "./services/TestDetailService";
import type { TestDetail } from "./types/TestDetail";
import PageLayout from "../common/components/PageLayout";
import AiAnalysisPanel from "../ai/components/AiAnalysisPanel";
import { getPotentialFlakyTestById } from "../flakyTest/services/FlakyTestService";
import type { FlakyTest } from "../flakyTest/types/FlakyTest";
import FlakinessBadge from "../flakyTest/components/FlakinessBadge";
import type {
    DateRange,
    DateRangeFilterProps,
} from "../common/types/TestResultFilterTypes";
import { toTimestampDateRange } from "../common/utils/dateRangeUtils";

type TestDetailPageProps = {
    dateFilter: DateRangeFilterProps;
};

type TestDetailContentProps = {
    testResultId: number;
    dateRange: DateRange;
};

const executionDateFormat = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
});

function formatExecutionDate(executedAt: string): string {
    const date = new Date(executedAt);

    return Number.isNaN(date.getTime())
        ? executedAt
        : executionDateFormat.format(date);
}

export default function TestDetailPage({
    dateFilter,
}: TestDetailPageProps) {

    const { testResultId: routeId } = useParams();
    const testResultId = Number(routeId);

    return (
        <PageLayout
            title="Test details"
            navigation={
                <Link
                    to="/test-results"
                    className="text-sm font-medium hover:underline"
                >
                    ← Back to Test Results
                </Link>
            }
        >
            {!Number.isSafeInteger(testResultId) || testResultId <= 0 ? (
                <p>Invalid test result ID.</p>
            ) : (
                <TestDetailContent
                    key={testResultId}
                    testResultId={testResultId}
                    dateRange={dateFilter.dateRange}
                />
            )}
        </PageLayout>
    );
}

function TestDetailContent({
    testResultId,
    dateRange,
}: TestDetailContentProps) {

    const { from, to } = dateRange;

    // Keeps track of the selected tab.
    const [activeTab, setActiveTab] =
        useState<"details" | "analysis">("details");

    const fetchDetails = useCallback(
        () => getTestDetailsById(testResultId),
        [testResultId]
    );

    const { data: executions, loading, error } =
        useFetchData<TestDetail>(fetchDetails);

    const testCaseId = executions?.[0]?.testCaseId;

    // Retrieve flakiness information using the global date filter.
    const fetchFlakyTest = useCallback(() => {

        if (!testCaseId) {
            return Promise.resolve([]);
        }

        const timestampRange = toTimestampDateRange({
            from,
            to,
        });

        return getPotentialFlakyTestById(testCaseId, {
            fromDate: timestampRange.from,
            toDate: timestampRange.to,
        });

    }, [testCaseId, from, to]);

    const { data: flakyTests, loading: flakyTestsLoading } =
        useFetchData<FlakyTest>(fetchFlakyTest);

    if (loading) return <p>Loading test details...</p>;
    if (error) return <p role="alert">{String(error)}</p>;
    if (!executions?.length) return <p>No executions found.</p>;

    const selectedDetail = executions.find(
        (execution) => execution.testResultId === testResultId
    );

    if (!selectedDetail) return <p>Test execution not found.</p>;

    const flakyTest = flakyTests?.find(
        (test) => test.testCaseId === selectedDetail.testCaseId
    );

    const notPassedCount = executions.filter(
        (execution) => execution.status !== "PASSED"
    ).length;

    return (
        <div className="flex flex-col gap-6">

            {/* Test information */}
            <header className="flex flex-wrap items-start justify-between gap-4">

                <div>
                    <div className="flex flex-wrap items-center gap-3">

                        <h2>{selectedDetail.testName}</h2>

                        {!flakyTestsLoading && flakyTest && (
                            <FlakinessBadge
                                level={flakyTest.flakinessLevel}
                                testCaseId={flakyTest.testCaseId}
                            />
                        )}

                    </div>

                    <p className="mt-1 text-sm text-secondary">
                        {selectedDetail.application} · {selectedDetail.sourceType}
                        {" · "}Execution #{selectedDetail.testResultId}
                        {" · "}{formatExecutionDate(selectedDetail.executedAt)}
                    </p>

                    <p className="mt-2 font-medium">
                        {selectedDetail.status}
                    </p>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
                    <p className="text-sm">Historical not passed</p>

                    <p className="font-semibold">
                        {notPassedCount} of {executions.length} executions
                    </p>
                </div>

            </header>

            {/* Navigation between test details and AI analysis */}
            {selectedDetail.status === "FAILED" && (
                <div className="flex border-b border-border">

                    <button
                        type="button"
                        onClick={() => setActiveTab("details")}
                        aria-pressed={activeTab === "details"}
                        className={`cursor-pointer border-b-2 px-5 py-3 text-sm
                            font-semibold transition-colors ${
                            activeTab === "details"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-secondary hover:text-blue-600"
                        }`}
                    >
                        Test details
                    </button>

                    <button
                        type="button"
                        onClick={() => setActiveTab("analysis")}
                        aria-pressed={activeTab === "analysis"}
                        className={`flex cursor-pointer items-center gap-2
                            border-b-2 px-5 py-3 text-sm font-semibold
                            transition-colors ${
                            activeTab === "analysis"
                                ? "border-blue-600 text-blue-600"
                                : "border-transparent text-secondary hover:text-blue-600"
                        }`}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
                            <path d="M5 3v4M3 5h4" />
                            <path d="M19 17v4M17 19h4" />
                        </svg>

                        AI Analysis
                    </button>

                </div>
            )}

            {/* Display the selected test details. */}
            {activeTab === "details" && (
                <>
                    <section className="space-y-3 rounded-xl border border-border p-4">

                        <h2 className="font-semibold">
                            Failure details
                        </h2>

                        {selectedDetail.errorMessage && (
                            <div className="rounded-lg bg-red-50 p-3 text-red-800">

                                <p className="text-sm font-semibold">
                                    Error message
                                </p>

                                <pre className="mt-1 whitespace-pre-wrap break-words text-sm">
                                    {selectedDetail.errorMessage}
                                </pre>

                            </div>
                        )}

                        {selectedDetail.failedStep && (
                            <div className="rounded-lg bg-background p-3">

                                <p className="text-sm font-semibold">
                                    Failed test step
                                </p>

                                <p className="mt-1 text-sm">
                                    {selectedDetail.failedStep}
                                </p>

                            </div>
                        )}

                        {!selectedDetail.errorMessage &&
                            !selectedDetail.failedStep && (
                                <p className="text-sm text-secondary">
                                    No failure details available for this execution.
                                </p>
                            )}

                    </section>

                    {/* Execution history */}
                    <section className="rounded-xl border border-border p-4">

                        <h2 className="mb-3 font-semibold">
                            Execution history
                        </h2>

                        <div className="flex gap-3 overflow-x-auto pb-2">

                            {executions.map((execution) => {

                                const statusColor =
                                    STATUS_COLORS[execution.status]
                                    ?? STATUS_COLORS.UNKNOWN;

                                const isSelected =
                                    execution.testResultId === testResultId;

                                return (
                                    <Link
                                        key={execution.testResultId}
                                        className="min-w-40 shrink-0 rounded-lg border p-3 hover:shadow-sm"
                                        to={`/test-details/${execution.testResultId}`}
                                        aria-current={isSelected ? "page" : undefined}
                                        style={{
                                            borderColor: statusColor,
                                            backgroundColor: `color-mix(in srgb, ${statusColor} 10%, transparent)`,
                                            boxShadow: isSelected
                                                ? `inset 0 0 0 2px ${statusColor}`
                                                : undefined,
                                        }}
                                    >
                                        <p className="text-sm">
                                            #{execution.testResultId}
                                        </p>

                                        <p className="mt-1 font-medium text-primary">
                                            {execution.status}
                                        </p>

                                        <time
                                            dateTime={execution.executedAt}
                                            className="text-sm text-secondary"
                                        >
                                            {formatExecutionDate(execution.executedAt)}
                                        </time>

                                    </Link>
                                );
                            })}

                        </div>
                    </section>
                </>
            )}

            {/* Display the AI analysis for the selected failed test. */}
            {activeTab === "analysis" &&
                selectedDetail.status === "FAILED" && (
                    <AiAnalysisPanel
                        key={testResultId}
                        testResultId={testResultId}
                        onCancel={() => setActiveTab("details")}
                    />
                )}

        </div>
    );
}