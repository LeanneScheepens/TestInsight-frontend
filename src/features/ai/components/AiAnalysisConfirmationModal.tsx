import { useEffect, useRef } from "react";

type AiAnalysisConfirmationModalProps = {
    onConfirm: () => void;
    onCancel: () => void;
    analysisType?: "failure" | "flakiness";
};


export default function AiAnalysisConfirmationModal({
    onConfirm,
    onCancel,
    analysisType = "failure",
}: AiAnalysisConfirmationModalProps) {

    const dialogRef = useRef<HTMLDialogElement>(null);

    // Open the confirmation modal when the component is displayed.
    useEffect(() => {

        const dialog = dialogRef.current;

        dialog?.showModal();

        return () => {
            dialog?.close();
        };

    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="ai-confirmation-title"
            aria-describedby="ai-confirmation-description"
            onCancel={(event) => {
                event.preventDefault();
                onCancel();
            }}
            className="m-auto w-[calc(100%-2rem)] max-w-md
                rounded-2xl border border-border bg-white
                p-0 shadow-xl backdrop:bg-slate-900/40"
        >
            <div className="p-6">

                {/* AI icon */}
                <div className="mb-5 flex h-12 w-12 items-center
                    justify-center rounded-xl bg-blue-100 text-blue-600">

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

                {/* Modal title */}
                <h2
                    id="ai-confirmation-title"
                    className="text-xl font-semibold text-primary"
                >
                    Generate AI analysis?
                </h2>

                <div
                    id="ai-confirmation-description"
                    className="mt-3 space-y-4"
                >
                    <p className="text-sm leading-6 text-secondary">
                        {analysisType === "flakiness"
    ? "No AI flakiness analysis is available for this test case yet."
    : "No AI analysis is available for this test result yet."}
                    </p>

                    {/* AI credit warning */}
                    <div className="flex items-start gap-3 rounded-xl
                        border border-amber-200 bg-amber-50 p-4">

                        <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            className="shrink-0 text-amber-700"
                            aria-hidden="true"
                        >
                            <circle cx="12" cy="12" r="10" />
                            <path d="M12 8v5M12 16h.01" />
                        </svg>

                        <span className="text-sm font-medium
                            leading-5 text-amber-800">
                            Generating a new analysis will consume
                            AI credits and may take a few seconds.
                        </span>
                    </div>

                    <p className="text-sm leading-6 text-secondary">
                        The analysis will be saved and can be viewed
                        again at no additional cost.
                    </p>
                </div>
            </div>

            {/* Confirmation buttons */}
            <footer className="flex flex-wrap justify-end gap-3
                border-t border-border px-6 py-4">

                <button
                    type="button"
                    onClick={onCancel}
                    className="cursor-pointer rounded-lg border
                        border-border bg-white px-4 py-2.5
                        text-sm font-medium text-secondary
                        transition-colors hover:bg-slate-100"
                >
                    Cancel
                </button>

                <button
                    type="button"
                    onClick={onConfirm}
                    className="cursor-pointer rounded-lg bg-blue-600
                        px-4 py-2.5 text-sm font-semibold text-white
                        transition-colors hover:bg-blue-700"
                >
                    Generate analysis
                </button>

            </footer>
        </dialog>
    );
}