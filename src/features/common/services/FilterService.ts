import { API_BASE_URL } from "../../common/config/apiConfig";
import type { ApplicationBarProps } from "../types/FilterBarProps";

export async function getApplications(): Promise<ApplicationBarProps["applications"]> {
    const response = await fetch(`${API_BASE_URL}/testresults/applications`);
    if (!response.ok) {
        throw new Error("Failed to fetch applications");
    }
    return response.json();
}