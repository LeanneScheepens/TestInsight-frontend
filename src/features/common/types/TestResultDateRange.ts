export type TestResultDateRange = {
    minDate: string | null;
    maxDate: string | null;
};

export type DateRange = {
    from: string;
    to: string;
};

export type DateRangeFilterProps = {
    dateRange: DateRange;
    onDateRangeChange: (range: DateRange) => void;
};