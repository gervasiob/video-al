import { getMockProject } from '@/lib/mock-data';
import { Project } from '@/lib/types';
import SpeakersClientPage from './speakers-client-page';

export default function SpeakersPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return <SpeakersClientPage project={project} />;
}
