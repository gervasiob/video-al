import RenderClientPage from './render-client-page';

export default function RenderPage({ params }: { params: { projectId: string } }) {
  return <RenderClientPage projectId={params.projectId} />;
}
