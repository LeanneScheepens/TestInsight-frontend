import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./features/dashboard/DashboardPage";
import TestOverview from "./features/testOverview/TestOverviewPage";
import { useFetchData } from "./features/common/hooks/useFetchData";
import { getApplications } from "./features/common/services/FilterService";
import Sidebar from "./features/common/components/Sidebar";
import type { DateRange } from "./features/common/types/TestResultFilterTypes";
import TestDetailPage from "./features/testDetails/TestDetailPage";
import FlakyTestDetailPage from "./features/flakyTest/FlakyTestDetailPage";

function App() {
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: "",
    to: "",
});

  const {
    data: applications,
    loading: applicationsLoading,
    error: applicationsError,
    refetch: refetchApplications,
} = useFetchData(getApplications);
  

  const applicationFilter = {
    applications,
    applicationId,
    onApplicationChange: setApplicationId,
    applicationsLoading,
    applicationsError,
    refetchApplications,
};

    const dateFilter = {
    dateRange,
    onDateRangeChange: setDateRange,
};

return (
    <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">

            <Routes>
                <Route path="/" element={<Navigate to="/test-results" replace />} />
                <Route
                    path="/dashboard"
                    element={<Dashboard applicationFilter={applicationFilter} dateFilter={dateFilter} />}
                />
                <Route
                    path="/test-results"
                    element={<TestOverview applicationFilter={applicationFilter} dateFilter={dateFilter} />}
                />
                <Route
    path="/test-details/:testResultId"
    element={<TestDetailPage dateFilter={dateFilter} />}
/>
<Route
    path="/flaky-tests/:testCaseId"
    element={
        <FlakyTestDetailPage dateFilter={dateFilter} />
    }
/>
            </Routes>
        </main>
    </div>
);
}

export default App;