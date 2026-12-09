type TestResultsErrorStateProps = {
    onRetry: () => void;
};

export default function TestResultsErrorState({
    onRetry,
}: TestResultsErrorStateProps) {
    return (
        <div className="flex flex-col items-center rounded-[20px] border border-slate-200 bg-white px-6 py-10 text-center">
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
                    <path d="m2 2 20 20" />
                    <path d="M5.8 5.8A7.5 7.5 0 0 0 9.5 20H17a5 5 0 0 0 2-.4" />
                    <path d="M21.4 17.4A5 5 0 0 0 17 10h-.5A7.5 7.5 0 0 0 9 5" />
                </svg>
            </div>

            <h2 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                Test results are temporarily unavailable
            </h2>

            <p className="mt-2 text-sm text-slate-600 sm:text-base">
                Try again in a moment to reload the test results.
            </p>

            <button
                type="button"
                onClick={onRetry}
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
                <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                >
                    <path d="M20 4v6h-6" />
                    <path d="M20 10a8 8 0 1 0 .1 4" />
                </svg>
                Try again
            </button>
        </div>
    );
}