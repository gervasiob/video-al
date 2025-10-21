'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function ProjectRootPage({ params }: { params: { projectId: string } }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/dashboard/projects/${params.projectId}/speakers`);
  }, [router, params.projectId]);

  return (
    <div className="flex items-center justify-center h-full">
        <p>Loading project...</p>
    </div>
  );
}
