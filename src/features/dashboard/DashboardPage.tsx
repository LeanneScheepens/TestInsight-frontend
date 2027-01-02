import TestStatusChart from "./components/TestStatusChart";
import TestStatusTrendChart from "./components/TestStatusTrendChart";
import TestStatusChangesChart from "./components/TestStatusFluctuationsChart";
import { FilterBar } from "../common/components/FilterBar";
import type {
    ApplicationProps,
    DateRangeFilterProps,
} from "../common/types/TestResultFilterTypes";
import { useCallback, useMemo } from "react";
import Card from "../common/components/Card";
import TestResultsErrorState from "../common/components/TestResultsErrorState";
import { useFetchData } from "../common/hooks/useFetchData";
import type { TestStatusCount } from "./types/TestStatusCount";
import type { TestStatusTrend } from "./types/TestStatusTrend";
import type { TestStatusChanges } from "./types/TestStatusChanges";
import {
    getLatestTestStatusCounts,
    getStatusTrendCount,
    getTestStatusChanges,
} from "./services/TestStatusService";
import PageLayout from "../common/components/PageLayout";
import {
    toTimestampDateRange,
    createRollingDateRange,
} from "../common/utils/dateRangeUtils";
import TestResultsEmptyState from "../common/components/TestResultsEmptyState";

type DashboardPageProps = {
    applicationFilter: ApplicationProps;
    dateFilter: DateRangeFilterProps;
};

export default function Dashboard({
    applicationFilter,
    dateFilter,
}: DashboardPageProps) {

    const { applicationId } = applicationFilter;
    const { from, to } = dateFilter.dateRange;

    const hasDateFilter = Boolean(from || to);

    const fetchStatusCounts = useCallback(
        () => getLatestTestStatusCounts(applicationId, { from, to }),
        [applicationId, from, to],
    );

    const {
        data: testStatusCounts,
        loading: statusCountsLoading,
        error: statusCountsError,
        refetch: refetchStatusCounts,
    } = useFetchData<TestStatusCount>(fetchStatusCounts);

    const fetchStatusTrends = useCallback(
        () => getStatusTrendCount(applicationId, { from, to }),
        [applicationId, from, to],
    );

    const {
        data: testStatusTrends,
        loading: statusTrendsLoading,
        error: statusTrendsError,
        refetch: refetchStatusTrends,
    } = useFetchData<TestStatusTrend>(fetchStatusTrends);

    // Determine the date range used by the status changes chart.
    const statusChangesDateRange = useMemo(
        () => hasDateFilter
            ? toTimestampDateRange({ from, to })
            : createRollingDateRange("30d"),
        [hasDateFilter, from, to]
    );

    // Retrieve test status changes for the selected date range.
    const fetchTestStatusChanges = useCallback(
        () => getTestStatusChanges(
            applicationId,
            statusChangesDateRange
        ),
        [applicationId, statusChangesDateRange]
    );

    const {
        data: testStatusChanges,
        loading: statusChangesLoading,
        error: statusChangesError,
        refetch: refetchStatusChanges,
    } = useFetchData<TestStatusChanges>(fetchTestStatusChanges);

    const anyChartLoading =
        statusCountsLoading ||
        statusTrendsLoading ||
        statusChangesLoading;

    const allChartsFailed =
        !anyChartLoading &&
        [
            statusCountsError,
            statusTrendsError,
            statusChangesError,
        ].every((error) => error !== null);

    const allChartsEmpty =
        !anyChartLoading &&
        statusCountsError === null &&
        statusTrendsError === null &&
        statusChangesError === null &&
        testStatusCounts.length === 0 &&
        testStatusTrends.length === 0 &&
        testStatusChanges.length === 0;

    function retryAllCharts() {
        refetchStatusCounts();
        refetchStatusTrends();
        refetchStatusChanges();
    }

    return (
        <PageLayout title="TestInsight Dashboard">
            <FilterBar
                {...applicationFilter}
                dateFilter={dateFilter}
            />

            <div>
                {allChartsFailed ? (
                    <TestResultsErrorState onRetry={retryAllCharts} />
                ) : allChartsEmpty ? (
                    <Card>
                        <TestResultsEmptyState dateRange={dateFilter.dateRange} />
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {statusCountsLoading ? (
                            <Card>Loading test results...</Card>
                        ) : statusCountsError !== null ? (
                            <TestResultsErrorState
                                onRetry={refetchStatusCounts}
                            />
                        ) : (
                            <TestStatusChart
                                testStatusCounts={testStatusCounts}
                                dateRange={dateFilter.dateRange}
                            />
                        )}

                        {statusTrendsLoading ? (
                            <Card>Loading test results...</Card>
                        ) : statusTrendsError !== null ? (
                            <TestResultsErrorState
                                onRetry={refetchStatusTrends}
                            />
                        ) : (
                            <TestStatusTrendChart
                                testStatusTrends={testStatusTrends}
                                dateRange={dateFilter.dateRange}
                            />
                        )}

                        <TestStatusChangesChart
                            testStatusChanges={testStatusChanges}
                            dateRange={statusChangesDateRange}
                            loading={statusChangesLoading}
                            hasError={statusChangesError !== null}
                            onRetry={refetchStatusChanges}
                            hasTestResults={
                                !hasDateFilter ||
                                    statusCountsLoading ||
                                    statusCountsError !== null
                                    ? null
                                    : testStatusCounts.length > 0
                            }
                        />
                    </div>
                )}
            </div>
        </PageLayout>
    );
}