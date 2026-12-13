import {useState} from 'react';
import {getJobStatus, getJobResult, uploadResume} from './api';
import './styles.css';

export default function App() {
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [jobDescription, setJobDescription] = useState<string>('');
    const [jobId, setJobId] = useState<string | null>(null);
    const [jobStatus, setJobStatus] = useState<string | null>(null);
    const [jobResult, setJobResult] = useState<{ score: number; matching_requirements: string[]; gaps_or_unverified_requirements: string[] } | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        try{
            setJobResult(null);
            setJobStatus(null);
            setError(null);

            const uploadResponse = await uploadResume(resumeFile!, jobDescription);
            setJobId(uploadResponse.jobId);
        }
        catch (err) {
            setError((err as Error).message);
        }
    }

    async function handleCheckStatus(event: React.MouseEvent<HTMLButtonElement>) {
        event.preventDefault();
        try {
            const statusResponse = await getJobStatus(jobId!);
            setJobStatus(statusResponse.status);

            if (statusResponse.status.toLowerCase() === 'completed') {
                const resultResponse = await getJobResult(jobId!);
                setJobResult(resultResponse);
            }
        } catch (err) {
            setError((err as Error).message);
        }
    }

    return (
        <main>
            <h1>
                AI Resume Scanner
            </h1>

            <form onSubmit={handleSubmit}>
                <input
                    type="file"
                    accept=".pdf"
                    onChange={(e) => setResumeFile(e.target.files ? e.target.files[0] : null)}
                    placeholder="Upload your resume"
                />

                <textarea
                    placeholder="Paste your job description here"
                    onChange={(e) => setJobDescription(e.target.value)}
                />

                <button type="submit">Submit</button>

            </form>

            {jobId && (
                <section>
                    <p>Job ID: {jobId}</p>
                    <button type="button" onClick={handleCheckStatus}>
                        Check Status
                    </button>
                    {jobStatus && <p>Status: {jobStatus}</p>}
                    
                </section>
            )}

            {jobResult && (
                <div>
                    <h2>Job Result</h2>
                    <p>Score: {jobResult.score}</p>
                    <h3>Matching Requirements:</h3>
                    <ul>
                        {jobResult.matching_requirements.map((req: string, index: number) => (
                            <li key={index}>{req}</li>
                        ))}
                    </ul>
                    <h3>Gaps or Unverified Requirements:</h3>
                    <ul>
                        {jobResult.gaps_or_unverified_requirements.map((gap: string, index: number) => (
                            <li key={index}>{gap}</li>
                        ))}
                    </ul>
                </div>
            )}
            
        </main>
    );
        
}
