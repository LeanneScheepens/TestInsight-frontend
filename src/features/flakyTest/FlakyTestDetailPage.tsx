import { useCallback, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import PageLayout from "../common/components/PageLayout";
import { useFetchData } from "../common/hooks/useFetchData";
import { getPotentialFlakyTestById } from "./services/FlakyTestService";
import type { FlakyTest } from "./types/FlakyTest";
import FlakyTestStatistics from "./components/FlakyTestStatics";
import FlakyTestExplanation from "./components/FlakyTestExplanation";
import FlakinessBadge from "./components/FlakinessBadge";
import FlakyAiAnalysisPanel from "./components/FlakyAiAnalysisPanel";
import type { DateRangeFilterProps } from "../common/types/TestResultFilterTypes";
import { toTimestampDateRange } from "../common/utils/dateRangeUtils";

type FlakyTestDetailPageProps = {
    dateFilter: DateRangeFilterProps;
};

export default function FlakyTestDetailPage({
    dateFilter,
}: FlakyTestDetailPageProps) {

    const { from, to } = dateFilter.dateRange;

    const [activeTab, setActiveTab] =
        useState<"details" | "ai">("details");

    const { testCaseId: routeId } = useParams();
    const testCaseId = Number(routeId);

    const isValidId =
        Number.isSafeInteger(testCaseId) && testCaseId > 0;

    // Convert the global date filter into a shared timestamp range.
    const timestampRange = useMemo(
        () => toTimestampDateRange({ from, to }),
        [from, to]
    );

    // Determine the displayed analysis period.
    const analysisPeriod =
        from && to
            ? `${from} – ${to}`
            : from
                ? `From ${from}`
                : to
                    ? `Until ${to}`
                    : "Last 30 days";

    // Retrieve flaky test information using the global date filter.
    const fetchFlakyTest = useCallback(() => {

        if (!isValidId) {
            return Promise.resolve([]);
        }

        return getPotentialFlakyTestById(testCaseId, {
            fromDate: timestampRange.from,
            toDate: timestampRange.to,
        });

    }, [testCaseId, isValidId, timestampRange]);

    const { data, loading, error } =
        useFetchData<FlakyTest>(fetchFlakyTest);

    const flakyTest = data?.find(
        (test) => test.testCaseId === testCaseId
    );

    return (
        <PageLayout
            title="Flaky test details"
            navigation={
                <Link
                    to="/test-results"
                    className="text-sm font-medium hover:underline"
                >
                    ← Back to Test Results
                </Link>
            }
        >
            {!isValidId ? (
                <p>Invalid test case ID.</p>
            ) : loading ? (
                <p>Loading flaky test details...</p>
            ) : error ? (
                <p role="alert">{String(error)}</p>
            ) : !flakyTest ? (
                <p>
                    No flaky test information available
                    for the selected period.
                </p>
            ) : (
                <div className="flex flex-col gap-6">

                    {/* Test information */}
                    <header>
                        <div className="flex flex-wrap items-center gap-3">

                            <h2>{flakyTest.testName}</h2>

                            <FlakinessBadge
                                level={flakyTest.flakinessLevel}
                            />

                        </div>

                        <p className="mt-1 text-sm text-secondary">
                            Analysis period: {analysisPeriod}
                        </p>
                    </header>

                    {/* Navigation tabs */}
                    <div className="flex gap-6 border-b border-border">

                        <button
                            type="button"
                            onClick={() => setActiveTab("details")}
                            className={`cursor-pointer border-b-2 px-2 py-3
                                text-sm font-medium ${
                                    activeTab === "details"
                                        ? "border-blue-600 text-blue-600"
                                        : "border-transparent text-secondary"
                                }`}
                        >
                            Flakiness details
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab("ai")}
                            className={`cursor-pointer border-b-2 px-2 py-3
                                text-sm font-medium ${
                                    activeTab === "ai"
                                        ? "border-blue-600 text-blue-600"
                                        : "border-transparent text-secondary"
                                }`}
                        >
                            AI analysis
                        </button>

                    </div>

                    {/* Flakiness details */}
                    {activeTab === "details" && (
                        <>
                            <FlakyTestStatistics test={flakyTest} />

                            <FlakyTestExplanation test={flakyTest} />
                        </>
                    )}

                    {/* AI analysis */}
                    {activeTab === "ai" && (
                        <FlakyAiAnalysisPanel
                            key={`${flakyTest.testCaseId}-${from}-${to}`}
                            testCaseId={flakyTest.testCaseId}
                            fromDate={timestampRange.from}
                            toDate={timestampRange.to}
                            onCancel={() => setActiveTab("details")}
                        />
                    )}

                </div>
            )}
        </PageLayout>
    );
}