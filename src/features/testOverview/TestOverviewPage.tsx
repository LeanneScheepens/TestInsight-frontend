import TestResultTable from "../testOverview/components/TestResultTable";
import { FilterBar } from "../common/components/FilterBar";
import type { ApplicationProps } from "../common/types/TestResultFilterTypes";
import type { DateRangeFilterProps } from "../common/types/TestResultFilterTypes";
import PageLayout from "../common/components/PageLayout";

type TestOverviewPageProps = {
    applicationFilter: ApplicationProps;
    dateFilter: DateRangeFilterProps;
};

export default function TestOverviewPage({ applicationFilter, dateFilter }: TestOverviewPageProps) {
    const {applicationId} = applicationFilter;

    return (
          <PageLayout title="Test overview">
            <FilterBar
                {...applicationFilter}
                dateFilter={dateFilter}
            />

            <TestResultTable
                applicationId={applicationId}
                dateRange={dateFilter.dateRange}
            />
        </PageLayout>
    );
}