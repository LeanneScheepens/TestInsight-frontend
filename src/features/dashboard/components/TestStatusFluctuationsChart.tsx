import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";

import Card from "../../common/components/Card";
import TestResultsErrorState from "../../common/components/TestResultsErrorState";
import { RANKED_COLORS } from "../../common/constants/rankedColors";
import type { TestStatusChanges } from "../types/TestStatusChanges";
import type { MouseEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getPotentialFlakyTestById } from "../../flakyTest/services/FlakyTestService";
import type { FlakyTest } from "../../flakyTest/types/FlakyTest";
import FlakinessBadge from "../../flakyTest/components/FlakinessBadge";
import type { DateRange } from "../../common/types/TestResultFilterTypes";
import TestResultsEmptyState from "../../common/components/TestResultsEmptyState";

const LINE_COLORS = [
    RANKED_COLORS.RANKED1,
    RANKED_COLORS.RANKED2,
    RANKED_COLORS.RANKED3,
];

const LINE_PATTERNS = [
    undefined,
    "8 5",
    "2 5",
];

const LINE_OFFSETS = [0.04, 0, -0.04];

type RankedTest = Pick<
    TestStatusChanges,
    "id" | "name" | "rank" | "testResultId" |
    "totalSwitches" | "totalExecutions" | "switchRate"
> & {
    results: TestStatusChanges[];
};

type ChartRow = {
    executedAt: number;
    testResultId: number;
    [key: string]: number;
};

type TestStatusChangesChartProps = {
    testStatusChanges: TestStatusChanges[];
    dateRange: DateRange;
    loading: boolean;
    hasError: boolean;
    onRetry: () => void;
    hasTestResults: boolean | null;
};

/** Converts the stored UTC timestamp into a numeric timestamp. */
function parseExecutionDate(executedAt: string): number {
    const hasTimeZone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(executedAt);

    return new Date(
        hasTimeZone ? executedAt : `${executedAt}Z`
    ).getTime();
}

/** Formats the full execution date using the Dutch time zone. */
function formatExecutionDate(timestamp: number): string {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam",
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).format(new Date(timestamp));
}

/** Formats axis labels based on the displayed time range. */
function formatAxisDate(
    timestamp: number,
    showTime: boolean
): string {
    return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Amsterdam",
        ...(showTime
            ? {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
            }
            : {
                day: "2-digit",
                month: "short",
            }),
    }).format(new Date(timestamp));
}

/** Groups individual executions by test ID and preserves their rank. */
function groupRankedTests(
    results: TestStatusChanges[]
): RankedTest[] {
    const testsById = new Map<number, RankedTest>();

    for (const result of results) {
        if (result.totalSwitches <= 0) {
            continue;
        }

        const test = testsById.get(result.id);

        if (test) {
            test.results.push(result);
        } else {
            testsById.set(result.id, {
                id: result.id,
                name: result.name,
                rank: result.rank,
                testResultId: result.testResultId,
                totalSwitches: result.totalSwitches,
                totalExecutions: result.totalExecutions,
                switchRate: result.switchRate,
                results: [result],
            });
        }
    }

    return Array.from(testsById.values())
        .map((test) => {
            test.results.sort(
                (a, b) =>
                    parseExecutionDate(a.executedAt) -
                    parseExecutionDate(b.executedAt) ||
                    a.testResultId - b.testResultId
            );

            // Link to the latest execution of the test.
            test.testResultId =
                test.results[test.results.length - 1].testResultId;

            return test;
        })
        .sort((a, b) => a.rank - b.rank)
        .slice(0, 3);
}

/** Builds one chart row for each individual test execution. */
function buildChartData(tests: RankedTest[]): ChartRow[] {
    const rows: ChartRow[] = [];

    for (const test of tests) {
        for (const result of test.results) {
            rows.push({
                executedAt: parseExecutionDate(result.executedAt),
                testResultId: result.testResultId,
                [`test_${test.id}`]:
                    (result.statusGroup === "PASSED" ? 1 : 0) +
                    LINE_OFFSETS[test.rank - 1],
            });
        }
    }

    return rows.sort(
        (a, b) =>
            a.executedAt - b.executedAt ||
            a.testResultId - b.testResultId
    );
}

/** Creates evenly distributed timestamps for the x-axis. */
function buildAxisTicks(chartData: ChartRow[]): number[] {
    if (chartData.length === 0) {
        return [];
    }

    const start = chartData[0].executedAt;
    const end = chartData[chartData.length - 1].executedAt;

    if (start === end) {
        return [start];
    }

    const tickCount = 4;
    const interval = (end - start) / (tickCount - 1);

    return Array.from(
        { length: tickCount },
        (_, index) => Math.round(start + index * interval)
    );
}

export default function TestStatusChangesChart({
    testStatusChanges,
    dateRange,
    loading,
    hasError,
    onRetry,
    hasTestResults,
}: TestStatusChangesChartProps) {

    const navigate = useNavigate();

    const { from, to } = dateRange;

    const rankedTests = groupRankedTests(testStatusChanges ?? []);

    const [flakyTests, setFlakyTests] = useState<FlakyTest[]>([]);

    const rankedTestIds = rankedTests
        .map((test) => test.id)
        .sort((a, b) => a - b)
        .join(",");

    // Retrieve flakiness classifications for the displayed date range.
    useEffect(() => {

        let cancelled = false;

        setFlakyTests([]);

        if (!rankedTestIds || loading || hasError) {
            return;
        }

        const ids = rankedTestIds.split(",").map(Number);

        Promise.allSettled(
            ids.map((id) =>
                getPotentialFlakyTestById(id, {
                    fromDate: from,
                    toDate: to,
                })
            )
        ).then((results) => {

            if (!cancelled) {
                setFlakyTests(
                    results.flatMap((result) =>
                        result.status === "fulfilled"
                            ? result.value
                            : []
                    )
                );
            }
        });

        return () => {
            cancelled = true;
        };

    }, [rankedTestIds, loading, hasError, from, to]);

    const chartData = buildChartData(rankedTests);
    const axisTicks = buildAxisTicks(chartData);

    const timeRange = chartData.length > 0
        ? chartData[chartData.length - 1].executedAt -
        chartData[0].executedAt
        : 0;

    const showTime = timeRange <= 24 * 60 * 60 * 1000;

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
            title="Test Status Fluctuations"
            description="Top 3 tests with the highest status switch rate."
        >
            {loading ? (
                <div className="h-[280px] flex items-center justify-center text-gray-500">
                    Loading test results...
                </div>
            ) : hasError ? (
                <TestResultsErrorState onRetry={onRetry} />
            ) : rankedTests.length === 0 ? (
                hasTestResults === false ? (
                    <TestResultsEmptyState dateRange={dateRange} />
                ) : (
                    <div className="flex flex-col items-center bg-white px-6 py-10 text-center">

                        <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-blue-50 text-blue-700">
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="size-8"
                            >
                                <path d="M3 3v18h18" />
                                <path d="M6 12h15" />
                            </svg>
                        </div>

                        <h3 className="text-lg font-semibold text-slate-900">
                            No status fluctuations detected
                        </h3>

                        <p className="mt-2 text-sm text-slate-600">
                            No changes between PASSED and NOT PASSED
                            were detected within the selected period.
                        </p>

                        <p className="mt-2 text-sm text-slate-600">
                            Try selecting a wider date range.
                        </p>

                    </div>
                )
            ) : (
                <>
                    <div onClickCapture={handleChartClick}>
                        <ResponsiveContainer width="100%" height={280}>
                            <LineChart
                                data={chartData}
                                margin={{
                                    top: 20,
                                    right: 25,
                                    left: 0,
                                    bottom: 10,
                                }}
                            >
                                <CartesianGrid
                                    stroke="#d1d5db"
                                    strokeDasharray="5 5"
                                    vertical={false}
                                    syncWithTicks={true}
                                />

                                <XAxis
                                    dataKey="executedAt"
                                    type="number"
                                    scale="linear"
                                    domain={["dataMin", "dataMax"]}
                                    ticks={axisTicks}
                                    interval="preserveStartEnd"
                                    minTickGap={20}
                                    tickFormatter={(value) =>
                                        formatAxisDate(value, showTime)
                                    }
                                    tick={{
                                        fontSize: 12,
                                        fill: "#374151",
                                    }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickMargin={12}
                                    height={40}
                                    padding={{
                                        left: 15,
                                        right: 15,
                                    }}
                                />

                                <YAxis
                                    domain={[0, 1]}
                                    ticks={[0, 1]}
                                    width={100}
                                    axisLine={false}
                                    tickLine={false}
                                    tickMargin={10}
                                    tick={{
                                        fontSize: 12,
                                        fill: "#374151",
                                    }}
                                    tickFormatter={(value) =>
                                        value === 1
                                            ? "PASSED"
                                            : "NOT PASSED"
                                    }
                                />

                                <Tooltip
                                    labelFormatter={(value) =>
                                        formatExecutionDate(Number(value))
                                    }
                                    formatter={(value) =>
                                        Number(value) >= 0.5
                                            ? "PASSED"
                                            : "NOT PASSED"
                                    }
                                    contentStyle={{
                                        borderRadius: "8px",
                                        border: "1px solid #e5e7eb",
                                        fontSize: "12px",
                                    }}
                                />

                                {rankedTests.map((test) => (
                                    <Line
                                        key={test.id}
                                        className={`test-chart-line-${test.id} cursor-pointer`}
                                        type="stepAfter"
                                        dataKey={`test_${test.id}`}
                                        name={test.name}
                                        stroke={LINE_COLORS[test.rank - 1]}
                                        strokeDasharray={
                                            LINE_PATTERNS[test.rank - 1]
                                        }
                                        strokeWidth={3}
                                        dot={false}
                                        activeDot={{ r: 5 }}
                                        connectNulls
                                        isAnimationActive={false}
                                    />
                                ))}
                            </LineChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Displays the ranked tests and their switch rates. */}
                    <div className="border-t border-gray-200 pt-4 mt-2">
                        <ul className="space-y-4">
                            {rankedTests.map((test) => (
                                <li
                                    key={test.id}
                                    className="flex items-center justify-between gap-4"
                                >
                                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                                        <span
                                            aria-hidden="true"
                                            className="h-2.5 w-2.5 rounded-full shrink-0"
                                            style={{
                                                backgroundColor:
                                                    LINE_COLORS[test.rank - 1],
                                            }}
                                        />

                                        <Link
                                            to={`/test-details/${test.testResultId}`}
                                            className="text-sm font-medium text-gray-900 hover:underline"
                                        >
                                            {test.name}
                                        </Link>

                                        {flakyTests
                                            .filter(
                                                (flakyTest) =>
                                                    flakyTest.testCaseId === test.id
                                            )
                                            .map((flakyTest) => (
                                                <FlakinessBadge
                                                    key={flakyTest.testCaseId}
                                                    level={flakyTest.flakinessLevel}
                                                    testCaseId={flakyTest.testCaseId}
                                                />
                                            ))}
                                    </div>

                                    <span className="text-sm font-semibold text-gray-900 shrink-0 tabular-nums">
                                        {test.switchRate.toFixed(1)}%
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </>
            )}

            {/* Explains how the switch rate is calculated. */}
            {!loading && !hasError && rankedTests.length > 0 && (
                <div className="mt-6 border-t border-gray-200 pt-4 flex items-start gap-2 text-sm text-gray-500">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="shrink-0 mt-0.5"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4" />
                        <path d="M12 8h.01" />
                    </svg>

                    <p>
                        Switch rate: the percentage of consecutive
                        execution pairs where the test status changes.
                    </p>
                </div>)}
        </Card>
    );
}