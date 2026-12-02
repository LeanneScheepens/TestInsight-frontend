import { API_BASE_URL } from "../../common/config/apiConfig";
import type { TestOverview } from "../types/TestOverview";


export async function getLatestTestResults() : Promise<TestOverview[]> {
    const response = await fetch( `${API_BASE_URL}/testresults/testOverview`);
    
    if(!response.ok){
        throw new Error("Failed to fetch test results")
    }
    return response.json();
}