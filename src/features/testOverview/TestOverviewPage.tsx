import TestResultTable from "../testOverview/components/TestResultTable";
import { FilterBar } from "../common/components/FilterBar";
import type { ApplicationProps } from "../common/types/TestResultFilterTypes";
import type { DateRangeFilterProps } from "../common/types/TestResultFilterTypes";

type TestOverviewPageProps = {
    applicationFilter: ApplicationProps;
    dateFilter: DateRangeFilterProps;
};

export default function TestOverviewPage({ applicationFilter, dateFilter }: TestOverviewPageProps) {
    const {applicationId} = applicationFilter;

    return (
        <div className="flex flex-col gap-6 p-6">
            <div>
                <h1>Test overview</h1>
                <FilterBar {...applicationFilter} dateFilter={dateFilter}/>
                <p>View and analyse all test results.</p>
            </div>

            <TestResultTable applicationId={applicationId} dateRange={dateFilter.dateRange} />
        </div>
    );
}