import { redirect } from 'next/navigation';

export default function ProjectRootPage({ params }: { params: { projectId: string } }) {
  redirect(`/dashboard/projects/${params.projectId}/speakers`);
}
