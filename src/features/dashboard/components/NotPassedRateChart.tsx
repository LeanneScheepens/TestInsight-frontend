import { useCallback } from "react";
import {
    CartesianGrid,
    Legend,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import Card from "../../common/components/Card";
import { RANKED_COLORS } from "../../common/constants/rankedColors";
import { useFetchData } from "../../common/hooks/useFetchData";
import type { TestResultFilterProps } from "../../common/types/TestResultFilterTypes";
import { getNotPassedRate } from "../services/TestStatusService";
import type { NotPassedRate } from "../types/NotPassedRate";
import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

const LINE_COLORS = [
    RANKED_COLORS.RANKED1,
    RANKED_COLORS.RANKED2,
    RANKED_COLORS.RANKED3,
];

type RankedTest = Pick<NotPassedRate, "id" | "name" | "rank" | "testResultId"> & {
    results: NotPassedRate[];
};

type ChartRow = {
    executedAt: string;
    [key: string]: string | number;
};

/** Groups daily results by test ID and preserves the rank assigned by the backend. */
function groupRankedTests(results: NotPassedRate[]): RankedTest[] {
    const testsById = new Map<number, RankedTest>();

    for (const result of results) {
        const test = testsById.get(result.id);

        if (test) {
            test.results.push(result);
        } else {
            testsById.set(result.id, {
                id: result.id,
                name: result.name,
                rank: result.rank,
                testResultId: result.testResultId,
                results: [result],
            });
        }
    }

    return Array.from(testsById.values());
}

/** Builds one chart row per date, with a separate value for each test. */
function buildChartData(tests: RankedTest[]): ChartRow[] {
    const rowsByDate = new Map<string, ChartRow>();

    for (const test of tests) {
        for (const result of test.results) {
            const date = result.executedAt;
            const row: ChartRow = rowsByDate.get(date) ?? { executedAt: date };

            row[`test_${test.id}`] = result.notPassedRate;
            rowsByDate.set(date, row);
        }
    }

    return Array.from(rowsByDate.values()).sort((a, b) =>
        a.executedAt.localeCompare(b.executedAt)
    );
}

export default function NotPassedRateChart({
    applicationId,
    dateRange,
}: TestResultFilterProps) {
    const { from, to } = dateRange;

    const fetchNotPassedRate = useCallback(
        () => getNotPassedRate(applicationId, { from, to }),
        [applicationId, from, to]
    );

    const navigate = useNavigate();


    const { data: notPassedRates, loading, error } =
        useFetchData<NotPassedRate>(fetchNotPassedRate);

    if (loading) {
        return <Card>Loading test results...</Card>;
    }

    if (error) {
        return <Card>{String(error)}</Card>;
    }

    if (!notPassedRates?.length) {
        return <Card>No test results available.</Card>;
    }

    const rankedTests = groupRankedTests(notPassedRates);
    const chartData = buildChartData(rankedTests);

    function handleChartClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const clickedTest = rankedTests.find((test) =>
        target.closest(`.test-chart-line-${test.id}`)
    );

    if (clickedTest) {
        navigate(`/test-details/${clickedTest.testResultId}`);
    }
}

    return (
        <Card
            title="Tests Whose Results Fluctuate the Most"
            description="Daily not-passed rates for the three tests with the largest average change between measured days."
        >
        <div onClickCapture={handleChartClick}>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="executedAt" />
                    <YAxis domain={[0, 100]} unit="%" />
                    <Tooltip
                        formatter={(value) =>
                            typeof value === "number" ? `${value.toFixed(1)}%` : ""
                        }
                    />
                    <Legend
    content={() => (
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-2">
            {rankedTests.map((test) => (
                <li key={test.id} className="flex items-center gap-2 text-sm">
                    <span
                        aria-hidden="true"
                        className="h-0.5 w-4"
                        style={{ backgroundColor: LINE_COLORS[test.rank - 1] }}
                    />
                    <Link
                        to={`/test-details/${test.testResultId}`}
                        className="text-black hover:underline"
                    >
                        {test.name}
                    </Link>
                </li>
            ))}
        </ul>
    )}
/>
                    {rankedTests.map((test) => (
                        <Line
                            key={test.id}
                            className={`test-chart-line-${test.id} cursor-pointer`}
                            type="monotone"
                            dataKey={`test_${test.id}`}
                            name={test.name}
                            stroke={LINE_COLORS[test.rank - 1]}
                            strokeWidth={2}
                            dot={{ r: 2 }}
                            activeDot={{ r: 5 }}
                        />
                    ))}
                </LineChart>
            </ResponsiveContainer>
            </div>
        </Card>
    );
}