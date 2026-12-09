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



const columns: ColumnDef<TestOverview>[] = [
    {
        accessorKey: "testName",
        header: "Test name",
        cell: ({ row }) => (
            <span className="font-semibold text-primary">
                {row.original.testName}
            </span>
        ),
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
        cell: ({ row }) => new Date(row.original.executedAt).toLocaleString(),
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


export default function TestResultTable({ applicationId, dateRange }: TestResultFilterProps) {
    
const { from, to } = dateRange;

    const fetchTestResults = useCallback(
          () => getLatestTestResults(applicationId, { from, to }),
          [applicationId, from, to]
      );

    const { data, loading, error, refetch } = useFetchData<TestOverview>(fetchTestResults);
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