const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";
const RESUME_ENDPOINT = "/Resume";

export interface UploadResponse {
    jobId: string;
}

export interface JobStatusResponse {
    jobId: string;
    status: string;
}

export interface JobResult {
    score: number;
    matching_requirements: string[];
    gaps_or_unverified_requirements: string[];
}

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${BASE_URL}${endpoint}`;
    const response = await fetch(url, options);

    if (!response.ok) {
        var errorText = await response.text();
        throw new Error(errorText || `Request failed with status ${response.status}`);
    }

    return response.json() as Promise<T>;
}

export async function getJobStatus(jobId: string): Promise<JobStatusResponse> {
    return request<JobStatusResponse>(`${RESUME_ENDPOINT}/${encodeURIComponent(jobId)}/status`);
}

export async function getJobResult(jobId: string): Promise<JobResult> {
    return request<JobResult>(`${RESUME_ENDPOINT}/${encodeURIComponent(jobId)}`);
}

export async function uploadResume(resume: File, jobDescription: string): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append("resume", resume);
    formData.append("jobDescription", jobDescription);

    return request<UploadResponse>(`${RESUME_ENDPOINT}`, {
        method: "POST",
        body: formData,
    });
}