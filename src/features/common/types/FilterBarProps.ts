import type { DateRangeFilterProps } from "./TestResultDateRange";

export type ApplicationDisplayer = {
    applications: { id: number; name: string }[];
    applicationId: number | null;
    onApplicationChange: (applicationId: number | null) => void;
    dateFilter: DateRangeFilterProps;
}
export type FilterBarProps = ApplicationDisplayer & {
    dateFilter: DateRangeFilterProps;
};