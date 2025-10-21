import { PageHeader } from '@/components/page-header';
import { getMockProject } from '@/lib/mock-data';
import { ProjectNav } from './project-nav';

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { projectId: string };
}) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="flex flex-col h-full">
      <PageHeader title={project.title} />
      <div className="mt-4">
        <ProjectNav projectId={params.projectId} />
      </div>
      <div className="flex-1 mt-6">{children}</div>
    </div>
  );
}
