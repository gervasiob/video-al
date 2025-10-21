import TranslateClientPage from './translate-client-page';

export default function TranslatePage({ params }: { params: { projectId: string } }) {
  return <TranslateClientPage projectId={params.projectId} />;
}
