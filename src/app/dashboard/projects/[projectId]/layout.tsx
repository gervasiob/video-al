'use client';

import { PageHeader } from '@/components/page-header';
import { ProjectNav } from './project-nav';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Project } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { projectId: string };
}) {
  const { user } = useUser();
  const firestore = useFirestore();

  const projectRef = useMemoFirebase(() => {
    if (!user || !params.projectId) return null;
    return doc(firestore, 'users', user.uid, 'projects', params.projectId);
  }, [user, firestore, params.projectId]);

  const { data: project, isLoading } = useDoc<Project>(projectRef);

  return (
    <div className="flex flex-col h-full">
      {isLoading ? (
        <Skeleton className="h-9 w-1/3" />
      ) : project ? (
        <PageHeader title={project.title} />
      ) : (
        <PageHeader title="Project not found" />
      )}
      
      <div className="mt-4">
        <ProjectNav projectId={params.projectId} />
      </div>

      <div className="flex-1 mt-6">
        {isLoading ? (
          <div className='space-y-4'>
            <Skeleton className="h-96 w-full" />
            <div className='flex justify-end'>
                <Skeleton className="h-10 w-32" />
            </div>
          </div>
        ) : project ? (
          children
        ) : (
          <div className="text-center py-16">
            <h3 className="text-lg font-medium">Project Not Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              We couldn&apos;t find the project you&apos;re looking for.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
