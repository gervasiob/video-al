import { getMockProject } from '@/lib/mock-data';
import VoiceTrainingClientPage from './voice-training-client-page';

export default function VoiceTrainingPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return <VoiceTrainingClientPage project={project} />;
}
