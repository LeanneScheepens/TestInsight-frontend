/**
 * @file shared types for filtering test results by application and execution date range.
 */

/** The available date range for filtering test results returned by the backend. */
export type TestResultDateRange = {
    minDate: string | null;
    maxDate: string | null;
};

/** the execution date range selected by the user for filtering test results. */
export type DateRange = {
    from: string;
    to: string;
};

/** The data selection and callback handler for the date range filter */
export type DateRangeFilterProps = {
    dateRange: DateRange;
    onDateRangeChange: (range: DateRange) => void;
};


/** Application options, selection, loading state, error state and retry handler. */
export type ApplicationProps = {
    applications: { id: number; name: string }[];
    applicationId: number | null;
    onApplicationChange: (applicationId: number | null) => void;
    applicationsLoading: boolean;
    applicationsError: string | null;
    refetchApplications: () => void;
};

/** Props for the filter bar component that combines application and date range filters */
export type FilterBarProps = ApplicationProps & {
    dateFilter: DateRangeFilterProps;
};

/** The selected filters passed to charts and the test results table.
 * These components use the value to fetch and do not receive change callbacks.
 */
export type TestResultFilterProps = {
    applicationId: number | null;
    dateRange: DateRange;
};
