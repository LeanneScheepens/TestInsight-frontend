export type ApplicationBarProps = {
    applications: { id: number; name: string }[];
    applicationId: number | null;
    onApplicationChange: (applicationId: number | null) => void;
}