import { useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Dashboard from "./features/dashboard/DashboardPage";
import TestOverview from "./features/testOverview/TestOverviewPage";
import { useFetchData } from "./features/common/hooks/useFetchData";
import { getApplications } from "./features/common/services/FilterService";
import Sidebar from "./features/common/components/Sidebar";
import type { DateRange } from "./features/common/types/TestResultFilterTypes";
import TestDetailPage from "./features/testDetails/TestDetailPage";

function App() {
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>({
    from: "",
    to: "",
});

  const { data: applications, error } = useFetchData(getApplications);
  

    const applicationFilter = {
        applications,
        applicationId,
        onApplicationChange: setApplicationId,
    };

    const dateFilter = {
    dateRange,
    onDateRangeChange: setDateRange,
};

return (
    <div className="flex min-h-screen">
        <Sidebar />

        <main className="min-w-0 flex-1">
            {error && <p role="alert">Could not load applications.</p>}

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
                    element={<TestDetailPage />}
                />
            </Routes>
        </main>
    </div>
);
}

export default App;