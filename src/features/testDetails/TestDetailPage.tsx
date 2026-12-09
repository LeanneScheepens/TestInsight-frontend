import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";

import { STATUS_COLORS } from "../common/constants/statusColors";
import { useFetchData } from "../common/hooks/useFetchData";
import { getTestDetailsById } from "./services/TestDetailService";
import type { TestDetail } from "./types/TestDetail";
import PageLayout from "../common/components/PageLayout";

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

export default function TestDetailPage() {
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
                />
            )}
        </PageLayout>
    );
}

function TestDetailContent({ testResultId }: { testResultId: number }) {
    const fetchDetails = useCallback(
        () => getTestDetailsById(testResultId),
        [testResultId]
    );

    const { data: executions, loading, error } =
        useFetchData<TestDetail>(fetchDetails);

    if (loading) return <p>Loading test details...</p>;
    if (error) return <p role="alert">{String(error)}</p>;
    if (!executions?.length) return <p>No executions found.</p>;

    const selectedDetail = executions.find(
        (execution) => execution.testResultId === testResultId
    );

    if (!selectedDetail) return <p>Test execution not found.</p>;

    const notPassedCount = executions.filter(
        (execution) => execution.status !== "PASSED"
    ).length;

    return (
        <div className="flex flex-col gap-6">
            <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2>
                        {selectedDetail.testName}
                    </h2>
                    <p className="mt-1 text-sm text-secondary">
                        {selectedDetail.application} · {selectedDetail.sourceType}
                        {" · "}Execution #{selectedDetail.testResultId}
                        {" · "}{formatExecutionDate(selectedDetail.executedAt)}
                    </p>
                    <p className="mt-2 font-medium">{selectedDetail.status}</p>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-800">
                    <p className="text-sm">Historical not passed</p>
                    <p className="font-semibold">
                        {notPassedCount} of {executions.length} executions
                    </p>
                </div>
            </header>

            <section className="space-y-3 rounded-xl border border-border p-4">
                <h2 className="font-semibold">Failure details</h2>

                {selectedDetail.errorMessage && (
                    <div className="rounded-lg bg-red-50 p-3 text-red-800">
                        <p className="text-sm font-semibold">Error message</p>
                        <pre className="mt-1 whitespace-pre-wrap break-words text-sm">
                            {selectedDetail.errorMessage}
                        </pre>
                    </div>
                )}

                {selectedDetail.failedStep && (
                    <div className="rounded-lg bg-background p-3">
                        <p className="text-sm font-semibold">Failed test step</p>
                        <p className="mt-1 text-sm">{selectedDetail.failedStep}</p>
                    </div>
                )}

                {!selectedDetail.errorMessage && !selectedDetail.failedStep && (
                    <p className="text-sm text-secondary">
                        No failure details available for this execution.
                    </p>
                )}
            </section>

            <section className="rounded-xl border border-border p-4">
                <h2 className="mb-3 font-semibold">Execution history</h2>

                <div className="flex gap-3 overflow-x-auto pb-2">
                    {executions.map((execution) => {
                        const statusColor =
                            STATUS_COLORS[execution.status] ?? STATUS_COLORS.UNKNOWN;

                        return (
                            <Link
                                key={execution.testResultId}
                                className="min-w-40 shrink-0 rounded-lg border p-3 hover:shadow-sm"
                                to={`/test-details/${execution.testResultId}`}
                                style={{
                                    borderColor: statusColor,
                                    backgroundColor: `color-mix(in srgb, ${statusColor} 10%, transparent)`,
                                }}
                            >
                                <p className="text-sm">#{execution.testResultId}</p>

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
        </div>
    );
}