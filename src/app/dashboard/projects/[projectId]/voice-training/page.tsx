import VoiceTrainingClientPage from './voice-training-client-page';

export default function VoiceTrainingPage({ params }: { params: { projectId: string } }) {
  return <VoiceTrainingClientPage projectId={params.projectId} />;
}
