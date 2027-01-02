import Card from "../../common/components/Card";
import type { TestStatusTrend } from "../types/TestStatusTrend";
import { STATUS_COLORS } from "../../common/constants/statusColors";
import type { DateRange } from "../../common/types/TestResultFilterTypes";
import TestResultsEmptyState from "../../common/components/TestResultsEmptyState";



import {
    ComposedChart,
    Area,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts";

function parseExecutionDate(value: string): Date {
    const hasTimezone = /Z$|[+-]\d{2}:\d{2}$/.test(value);

    return new Date(hasTimezone ? value : `${value}Z`);
}

export default function TestStatusTrendChart({
    testStatusTrends,
    dateRange,
}: {
    testStatusTrends: TestStatusTrend[];
    dateRange: DateRange;
}) {

 if (testStatusTrends.length === 0) {
    return (
        <Card title="Status trend over time">
            <TestResultsEmptyState dateRange={dateRange} />
        </Card>
    );
}
    const { from, to } = dateRange;

    const timeRange = from && to
        ? new Date(to).getTime() - new Date(from).getTime()
        : 30 * 24 * 60 * 60 * 1000;

    const showTime = timeRange <= 24 * 60 * 60 * 1000;

    const aggregationLabel =
    timeRange <= 60 * 60 * 1000
        ? "1 minute"
        : timeRange <= 6 * 60 * 60 * 1000
            ? "5 minutes"
            : showTime
                ? "15 minutes"
                : "1 day";

    // Determine all available test statuses.
    const statuses = [
        ...new Set(testStatusTrends.map(result => result.status))
    ];

    // Group test results by date.
    const groupedResults: Record<
        string,
        Record<string, string | number>
    > = {};

    testStatusTrends.forEach(({ status, count, executedAt }) => {

        if (!groupedResults[executedAt]) {
            groupedResults[executedAt] = {
                date: executedAt,
                total: 0
            };

            statuses.forEach(status => {
                groupedResults[executedAt][status] = 0;
            });
        }

        const day = groupedResults[executedAt];

        day[status] = Number(day[status]) + count;
        day.total = Number(day.total) + count;
    });

    // Sort the test results by date.
    const chartData = Object.values(groupedResults)
        .sort((a, b) =>
            String(a.date).localeCompare(String(b.date))
        );

    const lineWidths: Record<string, number> = {};

    for (let i = statuses.length - 1; i >= 0; i--) {
        const status = statuses[i];
        let width = 2;

        for (const otherStatus of statuses.slice(i + 1)) {
            const overlaps = chartData.some((day, index) => {
                if (index === 0) return false;

                const previousDay = chartData[index - 1];

                return (
                    Number(previousDay[status]) > 0 &&
                    Number(day[status]) > 0 &&
                    previousDay[status] === previousDay[otherStatus] &&
                    day[status] === day[otherStatus]
                );
            });

            if (overlaps) {
                width = Math.max(width, lineWidths[otherStatus] + 2);
            }
        }

        lineWidths[status] = width;
    }

    // Get the first execution timestamp of each day.
    const uniqueDates = chartData
        .filter((result, index) =>
            index === 0 ||
            String(result.date).split("T")[0] !==
            String(chartData[index - 1].date).split("T")[0]
        )
        .map(result => result.date);




    return (
        <Card
            title="Status trend over time"
            description={`Latest test status per test case, sampled every ${aggregationLabel} (UTC)`}
        >

            {/* Custom legend */}
            <div className="flex flex-wrap items-center gap-6 mb-6">

                <div className="flex items-center gap-2">

                    <span className="w-6 h-0.5 bg-black" />

                    <span className="text-secondary">
                        Total tests
                    </span>

                </div>

                {statuses.map(status => (
                    <div
                        key={status}
                        className="flex items-center gap-2"
                    >
                        <span
                            className="w-6 h-0.5"
                            style={{
                                backgroundColor: STATUS_COLORS[status]
                                    ?? "var(--color-muted)"
                            }}
                        />

                        <span className="text-secondary capitalize">
                            {status.toLowerCase()} tests
                        </span>
                    </div>
                ))}

            </div>

            {/* Line chart */}
            <div className="w-full h-64">

                <ResponsiveContainer width="100%" height="100%">

                    <ComposedChart
                        data={chartData}
                        margin={{
                            top: 10,
                            right: 5,
                            bottom: 10,
                            left: 5
                        }}
                    >

                        <CartesianGrid
                            vertical={false}
                            stroke="var(--color-border)"
                        />

                        <XAxis
                            type="number"
                            scale="time"
                            domain={
                                from && to
                                    ? [
                                        new Date(from).getTime(),
                                        new Date(to).getTime()
                                    ]
                                    : ["dataMin", "dataMax"]
                            }
                            
                            allowDataOverflow={true}
                            dataKey={(data) =>
                                parseExecutionDate(String(data.date)).getTime()
                            }
                            ticks={showTime
                                ? undefined
                                : uniqueDates.map(date =>
                                    parseExecutionDate(String(date)).getTime()
                                )
                            }
                            axisLine={false}
                            tickLine={false}
                            tickMargin={15}
                            tick={{
                                fill: "var(--color-secondary)",
                                fontSize: 12
                            }}
                            tickFormatter={(date: number) =>
                                new Date(date).toLocaleString("en-GB", {
                                    ...(showTime
                                        ? {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            hour12: false
                                        }
                                        : {
                                            day: "2-digit",
                                            month: "short"
                                        }),
                                    timeZone: "UTC"
                                })
                            }
                        />

                        <YAxis hide domain={[0, "auto"]} />

                        <Tooltip
                            labelFormatter={(date) =>
                                new Date(Number(date)).toLocaleString("en-GB", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    ...(showTime && {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                        second: "2-digit",
                                        hour12: false
                                    }),
                                    timeZone: "UTC"
                                }) + (showTime ? " UTC" : "")
                            }
                        />

                        <Area
                            dataKey="total"
                            name="Total tests"
                            stroke="#000000"
                            strokeWidth={2}
                            fill="#000000"
                            fillOpacity={0.08}
                            dot={false}
                            activeDot={{ r: 6 }}
                        />

                        {statuses.map(status => (
                            <Line
                                key={status}
                                type="monotone"
                                dataKey={(data) => {
                                    const index = chartData.indexOf(data);

                                    const current = Number(data[status] ?? 0);
                                    const previous = Number(chartData[index - 1]?.[status] ?? 0);
                                    const next = Number(chartData[index + 1]?.[status] ?? 0);

                                    return current > 0 || previous > 0 || next > 0
                                        ? current
                                        : null;
                                }}
                                name={
                                    status.charAt(0) +
                                    status.slice(1).toLowerCase() +
                                    " tests"
                                }
                                stroke={STATUS_COLORS[status]
                                    ?? "var(--color-muted)"}
                                strokeWidth={lineWidths[status]}
                                style={{
                                    filter: "drop-shadow(0 -0.5px 0 white) drop-shadow(0 0.5px 0 white)",
                                }}
                                dot={false}
                            />
                        ))}

                    </ComposedChart>

                </ResponsiveContainer>

            </div>

        </Card>
    );
}