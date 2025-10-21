import ShareClientPage from './share-client-page';

export default function SharePage({ params }: { params: { projectId: string } }) {
  return <ShareClientPage projectId={params.projectId} />;
}
