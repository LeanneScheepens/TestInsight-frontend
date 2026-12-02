import TestResultTable from "../testOverview/components/TestResultTable";

export default function TestOverviewPage() {
    return (
        <div className="flex flex-col gap-6 p-6">
            <div>
                <h1>Test overview</h1>
                <p>View and analyse all test results.</p>
            </div>

            <TestResultTable />
        </div>
    );
}