'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Download, Copy, Film, FileText, Wand, LoaderCircle } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast"
import type { Project } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';

export default function ShareClientPage({ projectId }: { projectId: string }) {
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading } = useDoc<Project>(projectRef);

  const shareLink = `https://video-alchemist.app/share/${projectId}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(shareLink);
    toast({
      title: "Copied to clipboard!",
      description: "The shareable link has been copied.",
    });
  }

  if (isLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-5 w-2/3" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="aspect-video w-full" />
                <div className="grid md:grid-cols-2 gap-4">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-24 w-full" />
                </div>
            </CardContent>
        </Card>
    );
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  const isReady = project.status === 'ready';

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Share Your Video</CardTitle>
          <CardDescription>
            {isReady 
              ? "Your video has been successfully rendered. Download it or share it with others."
              : "Your video is not ready yet. Please complete the rendering process."
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center text-center p-4">
            {isReady ? (
                 <Film className="h-24 w-24 text-muted-foreground" />
            ) : (
                <div className='space-y-4'>
                    <LoaderCircle className="mx-auto h-16 w-16 text-muted-foreground animate-spin" />
                    <h3 className="text-lg font-medium text-foreground">Video is processing...</h3>
                    <p className="text-sm text-muted-foreground">The video will appear here once it's ready.</p>
                     <Link href={`/dashboard/projects/${projectId}/render`}>
                        <Button variant="outline">
                            <Wand className="mr-2 h-4 w-4" />
                            Go to Rendering
                        </Button>
                    </Link>
                </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base font-medium">Download</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                    <Button className="flex-1" disabled={!isReady}>
                        <Download className="mr-2 h-4 w-4" />
                        Video (MP4)
                    </Button>
                    <Button variant="outline" className="flex-1" disabled={!isReady}>
                        <FileText className="mr-2 h-4 w-4" />
                        Subtitles (VTT)
                    </Button>
                </CardContent>
             </Card>
             <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-base font-medium">Share Link</CardTitle>
                </CardHeader>
                <CardContent className="flex gap-2">
                    <Input readOnly value={shareLink} disabled={!isReady} />
                    <Button variant="outline" size="icon" onClick={copyToClipboard} disabled={!isReady}>
                        <Copy className="h-4 w-4" />
                    </Button>
                </CardContent>
             </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
