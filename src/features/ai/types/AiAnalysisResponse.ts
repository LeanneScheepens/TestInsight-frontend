export type AiAnalysisResponse = {
    testResultId: number;
    failureSummary: string;
    possibleCauses: string[];
    supportingEvidence: string[];
    relevantTestHistory: string | null;
    uncertainty: string | null;
    modelName: string;
    createdAt: string;
};