import type { AiAnalysisResponse } from "../types/AiAnalysisResponse";

type AiAnalysisContentProps = {
    analysis: AiAnalysisResponse;
};

export default function AiAnalysisContent({
    analysis,
}: AiAnalysisContentProps) {

    return (
        <section className="overflow-hidden rounded-2xl border border-border bg-white">

            {/* Analysis header */}
            <header className="flex flex-wrap items-start justify-between gap-4
                border-b border-blue-100 bg-blue-50/60 p-6">

                <div className="flex items-start gap-4">

                    <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2L12 3Z" />
                            <path d="M5 3v4M3 5h4" />
                            <path d="M19 17v4M17 19h4" />
                        </svg>
                    </div>

                    <div>
                        <h2 className="text-lg font-semibold text-primary">
                            AI-supported failure analysis
                        </h2>

                        <p className="mt-1 text-sm text-secondary">
                            Possible causes based on this test's
                            execution history and failure evidence.
                        </p>
                    </div>
                </div>

                {/* AI warning */}
                <div className="flex items-center gap-2 rounded-xl
                    border border-amber-200 bg-amber-50 px-4 py-3">

                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="shrink-0 text-amber-800"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 11v5M12 7h.01" />
                    </svg>

                    <span className="text-xs font-semibold text-amber-800">
                        AI-generated analysis — verify before acting
                    </span>
                </div>
            </header>

            {/* Analysis content */}
            <div className="grid grid-cols-1 gap-8 p-6
                lg:grid-cols-[1.4fr_1fr]">

                {/* Left column */}
                <div className="min-w-0 space-y-8">

                    {/* Failure summary */}
                    <div>
                        <h3 className="inline-block rounded-md bg-blue-100
                            px-3 py-1 text-xs font-bold uppercase
                            tracking-wider text-blue-800">
                            Failure summary
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-primary
                            wrap-anywhere">
                            {analysis.failureSummary}
                        </p>
                    </div>

                    {/* Possible causes */}
                    {analysis.possibleCauses.length > 0 && (
                        <div>
                            <h3 className="inline-block rounded-md
                                bg-amber-100 px-3 py-1 text-xs font-bold
                                uppercase tracking-wider text-amber-800">
                                Possible causes
                            </h3>

                            <div className="mt-4 space-y-3">
                                {analysis.possibleCauses.map((cause, index) => (
                                    <div
                                        key={index}
                                        className="rounded-xl border-l-4
                                            border-amber-400 bg-amber-50
                                            p-5 text-sm leading-7
                                            text-primary wrap-anywhere"
                                    >
                                        {cause}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Supporting evidence */}
                    {analysis.supportingEvidence.length > 0 && (
                        <div>
                            <h3 className="inline-block rounded-md
                                bg-emerald-100 px-3 py-1 text-xs font-bold
                                uppercase tracking-wider text-emerald-800">
                                Supporting evidence
                            </h3>

                            <ul className="mt-4 divide-y divide-border
                                overflow-hidden rounded-xl border border-border">

                                {analysis.supportingEvidence.map(
                                    (evidence, index) => (
                                        <li
                                            key={index}
                                            className="p-4 text-sm leading-6
                                                text-primary wrap-anywhere"
                                        >
                                            {evidence}
                                        </li>
                                    )
                                )}
                            </ul>
                        </div>
                    )}
                </div>

                {/* Right column */}
                <div className="min-w-0 space-y-5">

                    {/* Uncertainty */}
                    {analysis.uncertainty && (
                        <div className="rounded-xl border border-border p-5">

                            <h3 className="inline-block rounded-md
                                bg-slate-100 px-3 py-1 text-xs font-bold
                                uppercase tracking-wider text-slate-700">
                                Uncertainty
                            </h3>

                            <p className="mt-4 text-sm leading-7
                                text-primary wrap-anywhere">
                                {analysis.uncertainty}
                            </p>
                        </div>
                    )}

                    {/* Relevant test history */}
                    {analysis.relevantTestHistory && (
                        <div className="rounded-xl border border-border p-5">

                            <h3 className="inline-block rounded-md
                                 bg-purple-100 px-3 py-1 text-xs font-bold
                                 uppercase tracking-wider text-purple-800">
                                Relevant test history
                            </h3>

                            <p className="mt-2 text-xs text-secondary">
                                Based on up to 5 previous test executions.
                            </p>

                            <p className="mt-4 text-sm leading-7
                                text-primary wrap-anywhere">
                                {analysis.relevantTestHistory}
                            </p>
                        </div>
                    )}

                    {/* Disclaimer */}
                    <div className="rounded-xl bg-slate-100 p-5">
                        <p className="text-sm leading-6 text-secondary">
                            You remain responsible for evaluating this analysis.
                            TestInsight does not modify code or test results.
                        </p>
                    </div>

                </div>
            </div>

            {/* Analysis metadata */}
            <footer className="flex flex-wrap justify-between gap-2
                border-t border-border px-6 py-4 text-xs text-secondary">

                <span>Model: {analysis.modelName}</span>

                <span>
                    Generated: {new Date(analysis.createdAt)
                        .toLocaleString("en-GB")}
                </span>

            </footer>
        </section>
    );
}