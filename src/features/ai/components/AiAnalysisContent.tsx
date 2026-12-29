import type { FlakyAiAnalysisResponse } from "../../flakyTest/types/FlakyAiAnalysisResponse";
import type { AiAnalysisResponse } from "../types/AiAnalysisResponse";

type AiAnalysisContentProps = {
    analysis: AiAnalysisResponse | FlakyAiAnalysisResponse;
};

// Formats a timestamp for display.
function formatAnalysisDate(value: string): string {
    return new Date(value).toLocaleString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

// Describes the actual period used for the flakiness analysis.
function getFlakyHistoryDescription(
    fromDate: string | null,
    toDate: string | null
): string {

    if (fromDate && toDate) {
        return `Based on available test execution history from ${formatAnalysisDate(fromDate)
            } until ${formatAnalysisDate(toDate)
            } (exclusive).`;
    }

    if (fromDate) {
        return `Based on available test execution history from ${formatAnalysisDate(fromDate)
            } onwards.`;
    }

    if (toDate) {
        return `Based on available test execution history before ${formatAnalysisDate(toDate)
            }.`;
    }

    return "Based on available test execution history.";
}

export default function AiAnalysisContent({
    analysis,
}: AiAnalysisContentProps) {

    const isFlakinessAnalysis = "flakinessSummary" in analysis;

    const title = isFlakinessAnalysis
        ? "AI-supported flakiness analysis"
        : "AI-supported failure analysis";

    const description = isFlakinessAnalysis
        ? "Possible causes of inconsistent test behaviour based on execution history and available evidence."
        : "Possible causes based on this test's execution history and failure evidence.";

    const summaryTitle = isFlakinessAnalysis
        ? "Flakiness summary"
        : "Failure summary";

    const summary = isFlakinessAnalysis
        ? analysis.flakinessSummary
        : analysis.failureSummary;

    const historyDescription = isFlakinessAnalysis
        ? getFlakyHistoryDescription(
            analysis.fromDate,
            analysis.toDate
        )
        : "Based on up to 5 previous test executions.";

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
                            {title}
                        </h2>

                        <p className="mt-1 text-sm text-secondary">
                            {description}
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

                    {/* Analysis summary */}
                    <div>
                        <h3 className="inline-block rounded-md bg-blue-100
                            px-3 py-1 text-xs font-bold uppercase
                            tracking-wider text-blue-800">
                            {summaryTitle}
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-primary
                            wrap-anywhere">
                            {summary}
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
                                            {typeof evidence === "string" ? (
                                                evidence
                                            ) : (
                                                <>
                                                    <p>{evidence.description}</p>

                                                    {evidence.sourceUrl && (
                                                        <a
                                                            href={evidence.sourceUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="mt-2 inline-block font-medium
                                                            text-blue-600 hover:underline"
                                                        >
                                                            View source code ↗
                                                        </a>
                                                    )}
                                                </>
                                            )}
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
                                {historyDescription}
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