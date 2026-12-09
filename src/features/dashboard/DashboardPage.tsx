import TestStatusChart from "./components/TestStatusChart";
import TestStatusTrendChart from "./components/TestStatusTrendChart";
import { FilterBar } from "../common/components/FilterBar";
import type { ApplicationProps } from "../common/types/TestResultFilterTypes";
import type { DateRangeFilterProps } from "../common/types/TestResultFilterTypes";
import NotPassedRateChart from "./components/NotPassedRateChart";
import { useCallback } from "react";
import Card from "../common/components/Card";
import TestResultsErrorState from "../common/components/TestResultsErrorState";
import { useFetchData } from "../common/hooks/useFetchData";
import type { TestStatusCount } from "./types/TestStatusCount";
import type { TestStatusTrend } from "./types/TestStatusTrend";
import { getLatestTestStatusCounts, getStatusTrendCount, getNotPassedRate } from "./services/TestStatusService";
import type { NotPassedRate } from "./types/NotPassedRate";
import PageLayout from "../common/components/PageLayout";

type DashboardPageProps = {
    applicationFilter: ApplicationProps;
    dateFilter: DateRangeFilterProps;
};

export default function Dashboard({ applicationFilter, dateFilter }: DashboardPageProps) {
    const { applicationId } = applicationFilter;
    const { from, to } = dateFilter.dateRange;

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

    const fetchNotPassedRate = useCallback(
        () => getNotPassedRate(applicationId, { from, to }),
        [applicationId, from, to],
    );

    const {
        data: notPassedRates,
        loading: notPassedRatesLoading,
        error: notPassedRatesError,
        refetch: refetchNotPassedRates,
    } = useFetchData<NotPassedRate>(fetchNotPassedRate);

    const anyChartLoading =
        statusCountsLoading || statusTrendsLoading || notPassedRatesLoading;

    const allChartsFailed =
        !anyChartLoading &&
        [statusCountsError, statusTrendsError, notPassedRatesError].every(
            (error) => error !== null,
        );

    function retryAllCharts() {
        refetchStatusCounts();
        refetchStatusTrends();
        refetchNotPassedRates();
    }

    return (
        <PageLayout title="TestInsight Dashboard">
            <FilterBar {...applicationFilter} dateFilter={dateFilter} />

            <div>
                {allChartsFailed ? (
                    <TestResultsErrorState onRetry={retryAllCharts} />
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {statusCountsLoading ? (
                            <Card>Loading test results...</Card>
                        ) : statusCountsError !== null ? (
                            <TestResultsErrorState onRetry={refetchStatusCounts} />
                        ) : (
                            <TestStatusChart testStatusCounts={testStatusCounts} />
                        )}
                        {statusTrendsLoading ? (
                            <Card>Loading test results...</Card>
                        ) : statusTrendsError !== null ? (
                            <TestResultsErrorState onRetry={refetchStatusTrends} />
                        ) : (
                            <TestStatusTrendChart testStatusTrends={testStatusTrends} />
                        )}
                        {notPassedRatesLoading ? (
                            <Card>Loading test results...</Card>
                        ) : notPassedRatesError !== null ? (
                            <TestResultsErrorState onRetry={refetchNotPassedRates} />
                        ) : (
                            <NotPassedRateChart notPassedRates={notPassedRates} />
                        )}
                        </div>
                )}
                    </div>

        </PageLayout>
    );

}