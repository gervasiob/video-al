import { getMockProject } from '@/lib/mock-data';
import TranscriptClientPage from './transcript-client-page';

export default function TranscriptPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project || !project.transcription) {
    return <div>Project or transcription not found</div>;
  }

  return <TranscriptClientPage project={project} />;
}
