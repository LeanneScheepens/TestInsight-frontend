export interface FlakyAiAnalysisResponse {
    testCaseId: number;
    flakinessSummary: string;
    possibleCauses: string[];
    supportingEvidence: string[];
    relevantTestHistory: string | null;
    uncertainty: string | null;
    modelName: string;
    createdAt: string;
    fromDate: string | null;
    toDate: string | null;
}