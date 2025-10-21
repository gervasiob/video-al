import { getMockProject } from '@/lib/mock-data';
import ShareClientPage from './share-client-page';

export default function SharePage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return <ShareClientPage project={project} />;
}
