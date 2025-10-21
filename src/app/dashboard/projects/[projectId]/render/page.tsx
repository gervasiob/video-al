import { getMockProject } from '@/lib/mock-data';
import RenderClientPage from './render-client-page';

export default function RenderPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return <RenderClientPage project={project} />;
}
