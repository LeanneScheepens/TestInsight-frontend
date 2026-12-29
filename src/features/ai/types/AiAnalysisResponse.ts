export type AiEvidence = {
    description: string;
    sourceUrl: string | null;
};

export type AiAnalysisResponse = {
    testResultId: number;
    failureSummary: string;
    possibleCauses: string[];
    supportingEvidence: AiEvidence[];
    relevantTestHistory: string | null;
    uncertainty: string | null;
    modelName: string;
    createdAt: string;
};