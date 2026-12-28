export interface TestOverview{
    testResultId: number;
    testCaseId: number;
    testName: string;
    application: string;
    status: string;
    executedAt: string;
    sourceType: string;
    notPassedCount: number;
    totalCount: number;

}