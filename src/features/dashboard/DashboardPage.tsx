import TestStatusChart from "./components/TestStatusChart";
import TestStatusTrendChart from "./components/TestStatusTrendChart";
import { FilterBar } from "../common/components/FilterBarProps";
import type { ApplicationBarProps } from "../common/types/FilterBarProps";

type DashboardPageProps = {
    applicationFilter: ApplicationBarProps;
};

export default function Dashboard({ applicationFilter }: DashboardPageProps) {
    const {applicationId} = applicationFilter;


    return (
        <main className="p-8">

            <h1 className="mb-6">
                TestInsight Dashboard
            </h1>
            <FilterBar {...applicationFilter} />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <TestStatusChart applicationId={applicationId} />
                <TestStatusTrendChart applicationId={applicationId} />
            </div>
            
        </main>
    );

}