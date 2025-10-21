'use client';

import SpeakersClientPage from './speakers-client-page';

export default function SpeakersPage({ params }: { params: { projectId: string } }) {
  // The client page will now fetch the project data
  return <SpeakersClientPage projectId={params.projectId} />;
}
