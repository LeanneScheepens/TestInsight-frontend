import TestResultTable from "../testOverview/components/TestResultTable";
import { FilterBar } from "../common/components/FilterBarProps";
import type { ApplicationBarProps } from "../common/types/FilterBarProps";

type TestOverviewPageProps = {
    applicationFilter: ApplicationBarProps;
};

export default function TestOverviewPage({ applicationFilter }: TestOverviewPageProps) {
    return (
        <div className="flex flex-col gap-6 p-6">
            <div>
                <h1>Test overview</h1>
                <FilterBar {...applicationFilter} />
                <p>View and analyse all test results.</p>
            </div>

            <TestResultTable applicationId={applicationFilter.applicationId} />
        </div>
    );
}