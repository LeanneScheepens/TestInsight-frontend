import type { FlakyTest } from "../types/FlakyTest";

type FlakyTestExplanationProps = {
    test: FlakyTest;
};

export default function FlakyTestExplanation({
    test,
}: FlakyTestExplanationProps) {
    const criteria = [
        {
            title: "Switch rate detection",
            met: test.totalExecutions >= 5 && test.switchRate >= 30,
            description:
                `The test has ${test.totalExecutions} executions ` +
                `and a switch rate of ${test.switchRate.toFixed(2)}%. ` +
                "The threshold is at least 5 executions and a 30% switch rate.",
        },
        {
            title: "Retry detection",
            met: test.recoveredRuns > 0,
            description:
                `${test.recoveredRuns} runs contained a failed ` +
                "execution followed by a successful retry.",
        },
        {
            title: "Source code comparison",
            met: test.unchangedCodeSwitches > 0,
            description:
                `${test.unchangedCodeSwitches} status changes occurred ` +
                "without changes to the identified relevant source code.",
        },
    ];

    return (
        <section className="space-y-4 rounded-xl border border-border p-4">
            <h2 className="font-semibold">
    Reasons for flakiness classification
</h2>

            {criteria.filter((criterion) => criterion.met).map((criterion) => (
                <div
                    key={criterion.title}
                    className="rounded-lg border border-border p-4"
                >
                  <h3 className="font-semibold">
    {criterion.title}
</h3>

                    <p className="mt-2 text-sm text-secondary">
                        {criterion.description}
                    </p>
                </div>
            ))}
        </section>
    );
}