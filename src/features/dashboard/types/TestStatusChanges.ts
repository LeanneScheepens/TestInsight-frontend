export interface TestStatusChanges {
       id: number;
    name: string;
    executedAt: string;
    statusGroup: "PASSED" | "NOT PASSED";
    testResultId: number;
    totalSwitches: number;
    totalExecutions: number;
    switchRate: number;
    rank: number;
}