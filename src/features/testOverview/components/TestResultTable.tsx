import { useCallback } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import Card from "../../common/components/Card";
import DataTable from "../../common/components/DataTable";
import { STATUS_COLORS } from "../../common/constants/statusColors";
import { useFetchData } from "../../common/hooks/useFetchData";
import { getLatestTestResults } from "../services/TestResultService";
import type { TestOverview } from "../types/TestOverview";
import type { TestResultFilterProps } from "../../common/types/TestResultFilterTypes";
import { useNavigate } from "react-router-dom";
import TestResultsErrorState from "../../common/components/TestResultsErrorState";
import type { FlakyTest } from "../../flakyTest/types/FlakyTest";
import { getPotentialFlakyTests } from "../../flakyTest/services/FlakyTestService";
import FlakinessBadge from "../../flakyTest/components/FlakinessBadge";
import {
    toTimestampDateRange,
    formatDateTime,
} from "../../common/utils/dateRangeUtils";
import TestResultsEmptyState from "../../common/components/TestResultsEmptyState";



export default function TestResultTable({ applicationId, dateRange }: TestResultFilterProps) {
    
const { from, to } = dateRange;

    const fetchTestResults = useCallback(
          () => getLatestTestResults(applicationId, { from, to }),
          [applicationId, from, to]
      );

    const { data, loading, error, refetch } = useFetchData<TestOverview>(fetchTestResults);
  
    // Retrieve potentially flaky tests using the global filters.
const fetchFlakyTests = useCallback(() => {

    const timestampRange = toTimestampDateRange({
        from,
        to,
    });

    return getPotentialFlakyTests({
        applicationId,
        fromDate: timestampRange.from,
        toDate: timestampRange.to,
    });

}, [applicationId, from, to]);

const { data: flakyTests } =
    useFetchData<FlakyTest>(fetchFlakyTests);

    const columns: ColumnDef<TestOverview>[] = [
{
    accessorKey: "testName",
    header: "Test name",
    cell: ({ row }) => {
        const flakyTest = flakyTests?.find(
            (test) => test.testCaseId === row.original.testCaseId
        );

        return (
            <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-primary">
                    {row.original.testName}
                </span>

               {flakyTest && (
    <FlakinessBadge
        level={flakyTest.flakinessLevel}
        testCaseId={flakyTest.testCaseId}
    />
)}
            </div>
        );
    },
},
    {
        accessorKey: "application",
        header: "Application",
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
            <span
                className="font-semibold"
                style={{
                    color: STATUS_COLORS[row.original.status] ?? STATUS_COLORS.UNKNOWN,
                }}
            >
                {row.original.status}
            </span>
        ),
    },
    {
    accessorKey: "executedAt",
    header: "Execution date / time",
    cell: ({ row }) => formatDateTime(row.original.executedAt),
},
    {
        accessorKey: "sourceType",
        header: "Source",
    },
    {
        id: "historicalResult",
        header: "Historical result",
        accessorFn: (row) =>
            Number(row.totalCount) > 0
                ? Number(row.notPassedCount) / Number(row.totalCount)
                : 0,
        cell: ({ row }) => (
            <span>
                {row.original.notPassedCount} of {row.original.totalCount}
            </span>
        ),
    },
];

    const navigate = useNavigate();

    function handleRowClick(row: TestOverview){
        navigate(`/test-details/${row.testResultId}`);
    }

    if (!loading && error !== null) {
    return <TestResultsErrorState onRetry={refetch} />;
}


 return (
    <Card title="Test results">
        {loading ? (
            <p>Loading test results...</p>
        ) : data.length === 0 ? (
            <TestResultsEmptyState dateRange={dateRange} />
        ) : (
            <DataTable<TestOverview>
                data={data}
                columns={columns}
                pageSize={10}
                onRowClick={handleRowClick}
            />
        )}
    </Card>
);
}