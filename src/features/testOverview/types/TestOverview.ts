export interface TestOverview{
    testName: string;
    application: string;
    status: string;
    executedAt: string;
    sourceType: string;
    notPassedCount: number;
    totalCount: number;

}