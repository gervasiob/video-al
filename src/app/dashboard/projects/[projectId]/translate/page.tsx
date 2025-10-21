import { getMockProject } from '@/lib/mock-data';
import TranslateClientPage from './translate-client-page';

export default function TranslatePage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project || !project.transcription) {
    return <div>Project or transcription not found</div>;
  }

  return <TranslateClientPage project={project} />;
}
