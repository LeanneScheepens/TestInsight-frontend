import { Link } from "react-router-dom";
import type { FlakinessLevel } from "../types/FlakyTest";

const FLAKINESS_STYLES: Record<
    FlakinessLevel,
    { label: string; className: string }
> = {
    POTENTIALLY_NOT_FLAKY: {
        label: "Potentially not flaky",
        className: "border-green-300 bg-green-50 text-green-800",
    },
    POTENTIALLY_FLAKY: {
        label: "Potentially flaky",
        className: "border-yellow-300 bg-yellow-50 text-yellow-800",
    },
    LIKELY_FLAKY: {
        label: "Likely flaky",
        className: "border-orange-300 bg-orange-50 text-orange-800",
    },
    MOST_LIKELY_FLAKY: {
        label: "Most likely flaky",
        className: "border-red-300 bg-red-50 text-red-800",
    },
};

type FlakinessBadgeProps = {
    level: FlakinessLevel;
    testCaseId?: number;
};

export default function FlakinessBadge({
    level,
    testCaseId,
}: FlakinessBadgeProps) {
    const style = FLAKINESS_STYLES[level];

    if (!style || level === "POTENTIALLY_NOT_FLAKY") {
        return null;
    }

    const { label, className } = style;

    if (testCaseId === undefined) {
    return (
        <span
            className={`rounded-full border px-3 py-1
                text-xs font-semibold ${className}`}
        >
            {label}
        </span>
    );
}

    return (
        <Link
            to={`/flaky-tests/${testCaseId}`}
            onClick={(event) => event.stopPropagation()}
            className={`cursor-pointer rounded-full border px-3 py-1
                text-xs font-semibold hover:underline
                transition-colors ${className}`}
        >
            {label}
        </Link>
    );
}