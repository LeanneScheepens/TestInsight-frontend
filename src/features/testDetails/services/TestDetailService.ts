import { API_BASE_URL } from "../../common/config/apiConfig";
import type { TestDetail } from "../types/TestDetail";

export async function getTestDetailsById(testResultId: number): Promise<TestDetail[]> {
    const response = await fetch(`${API_BASE_URL}/testresults/${testResultId}`);
    if (!response.ok) {
        throw new Error(`Could not load test details (${response.status})`);
    }
    return response.json();
}