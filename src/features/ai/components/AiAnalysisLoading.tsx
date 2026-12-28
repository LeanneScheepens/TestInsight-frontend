type AiAnalysisLoadingProps = {
    generating: boolean;
};

export default function AiAnalysisLoading({
    generating,
}: AiAnalysisLoadingProps) {

    return (
        <div
            role="status"
            className="flex flex-col items-center justify-center
                gap-4 rounded-xl border border-border bg-white p-12"
        >
            <div className="h-8 w-8 animate-spin rounded-full
                border-2 border-blue-200 border-t-blue-600" />

            <p className="text-sm font-medium text-secondary">
                {generating
                    ? "Generating AI analysis..."
                    : "Retrieving AI analysis..."}
            </p>

            {generating && (
                <p className="text-xs text-secondary">
                    This may take a few seconds.
                </p>
            )}
        </div>
    );
}