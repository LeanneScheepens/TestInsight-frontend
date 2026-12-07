import TestStatusChart from "./components/TestStatusChart";
import TestStatusTrendChart from "./components/TestStatusTrendChart";
import { FilterBar } from "../common/components/FilterBar";
import type { ApplicationProps } from "../common/types/TestResultFilterTypes";
import type { DateRangeFilterProps } from "../common/types/TestResultFilterTypes";
import NotPassedRateChart from "./components/NotPassedRateChart";

type DashboardPageProps = {
    applicationFilter: ApplicationProps;
    dateFilter: DateRangeFilterProps;
};

export default function Dashboard({ applicationFilter, dateFilter }: DashboardPageProps) {
    const {applicationId} = applicationFilter;


    return (
        <main className="p-8">

            <h1 className="mb-6">
                TestInsight Dashboard
            </h1>
            <FilterBar {...applicationFilter} dateFilter={dateFilter} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TestStatusChart applicationId={applicationId} dateRange={dateFilter.dateRange} />
                <TestStatusTrendChart applicationId={applicationId} dateRange={dateFilter.dateRange} />
                <NotPassedRateChart applicationId={applicationId} dateRange={dateFilter.dateRange} />
            </div>
            
        </main>
    );

}