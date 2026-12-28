import type { FlakyTest } from "../types/FlakyTest";

type FlakyTestStatisticsProps = {
    test: FlakyTest;
};

export default function FlakyTestStatistics({
    test,
}: FlakyTestStatisticsProps) {
    const statistics = [
        { label: "Total executions", value: test.totalExecutions },
        { label: "Total runs", value: test.totalRuns },
        { label: "Total switches", value: test.totalSwitches },
        { label: "Switch rate", value: `${test.switchRate.toFixed(2)}%` },
        { label: "Recovered runs", value: test.recoveredRuns },
        { label: "Unchanged code switches", value: test.unchangedCodeSwitches },
    ];

    return (
        <section className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {statistics.map(({ label, value }) => (
                <div
                    key={label}
                    className="rounded-xl border border-border p-4"
                >
                    <p className="text-sm text-secondary">{label}</p>
                    <p className="mt-2 text-2xl font-semibold">
                        {value}
                    </p>
                </div>
            ))}
        </section>
    );
}