type AiAnalysisErrorProps = {
    error: string;
    onCancel: () => void;
};

export default function AiAnalysisError({
    error,
    onCancel,
}: AiAnalysisErrorProps) {

    return (
        <div
            role="alert"
            className="rounded-xl border border-red-200
                bg-red-50 p-5"
        >
            <p className="text-sm text-red-800">
                {error}
            </p>

            <button
                type="button"
                onClick={onCancel}
                className="mt-3 cursor-pointer text-sm
                    font-medium text-red-800 hover:underline"
            >
                Back to test details
            </button>
        </div>
    );
}