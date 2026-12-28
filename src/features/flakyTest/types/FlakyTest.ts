export type FlakinessLevel =
    | "POTENTIALLY_NOT_FLAKY"
    | "POTENTIALLY_FLAKY"
    | "LIKELY_FLAKY"
    | "MOST_LIKELY_FLAKY";

export interface FlakyTest {
    testCaseId: number;
    testName: string;
    totalExecutions: number;
    totalSwitches: number;
    switchRate: number;
    totalRuns: number;
    recoveredRuns: number;
    unchangedCodeSwitches: number;
    flakinessLevel: FlakinessLevel;
}