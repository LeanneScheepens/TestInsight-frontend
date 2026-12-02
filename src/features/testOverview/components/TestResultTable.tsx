import Card from "../../common/components/Card";
import DataTable from "../../common/components/DataTable";
import { useFetchData } from "../../common/hooks/useFetchData";
import {STATUS_COLORS} from "../../common/constants/statusColors";
import { getLatestTestResults } from "../services/TestResultService";
import type { ColumnDef } from "@tanstack/react-table";
import type { TestOverview } from "../types/TestOverview";

const columns: ColumnDef<TestOverview>[] = [
    {
        accessorKey: "testName",
        header: "Test name",
        cell: ({ row }) => (
            <span className="font-semibold text-primary">
                {row.original.testName}
            </span>
        )
    },
    {
        accessorKey: "application",
        header: "Application"
    },
    {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
            <span
                className="font-semibold"
                style={{
                    color: STATUS_COLORS[row.original.status]
                        ?? STATUS_COLORS.UNKNOWN
                }}
            >
                {row.original.status}
            </span>
        )
    },
    {
        accessorKey: "executedAt",
        header: "Execution date / time",
        cell: ({ row }) =>
            new Date(row.original.executedAt).toLocaleString()
    },
    {
        accessorKey: "sourceType",
        header: "Source"
    },
    {
        id: "historicalResult",
        header: "Historical result",
        accessorFn: row =>
            Number(row.totalCount) > 0
                ? Number(row.notPassedCount) / Number(row.totalCount)
                : 0,
        cell: ({ row }) => (
            <span>
                {row.original.notPassedCount} of {row.original.totalCount}
            </span>
        )
    }
];

const EMPTY_RESULTS: TestOverview[] = [];

export default function TestResultTable() {

    const { data, loading, error } = useFetchData<TestOverview>(
        getLatestTestResults
    );

    return (
        <Card title="Test results">
            {loading ? (
                <p>Loading test results...</p>
            ) : error ? (
                <p>Failed to load test results.</p>
            ) : (
                <DataTable<TestOverview>
                    data={data ?? EMPTY_RESULTS}
                    columns={columns}
                    pageSize={10}
                />
            )}
        </Card>
    );
}