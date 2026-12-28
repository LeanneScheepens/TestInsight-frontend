export type TestDetail = {
    testResultId: number;
    testCaseId : number;
    testName: string;
    status: string;
    errorMessage: string | null;
    failedStep: string | null;
    executedAt: string;
    application: string;
    sourceType: string;
};