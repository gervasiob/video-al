import TranscriptClientPage from './transcript-client-page';

export default function TranscriptPage({ params }: { params: { projectId: string } }) {
  return <TranscriptClientPage projectId={params.projectId} />;
}
