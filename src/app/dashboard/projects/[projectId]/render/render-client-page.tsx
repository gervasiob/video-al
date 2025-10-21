'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Wand, Music, Captions, LoaderCircle } from 'lucide-react';
import Link from 'next/link';
import type { Project } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function RenderClientPage({ projectId }: { projectId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const [progress, setProgress] = useState(0);
  const [isRendering, setIsRendering] = useState(false);
  
  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading: isProjectLoading } = useDoc<Project>(projectRef);

  const isComplete = project?.status === 'ready';

  useEffect(() => {
    if (project?.status === 'rendering') {
        setIsRendering(true);
    } else {
        setIsRendering(false);
    }
  }, [project?.status]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRendering && progress < 100) {
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 95) { // Stop before 100 to wait for DB update
            clearInterval(timer);
            return 95;
          }
          return prev + 5;
        });
      }, 500);
    }
    return () => clearInterval(timer);
  }, [isRendering, progress]);

  const handleStartRendering = async () => {
    if (!projectRef) return;
    setIsRendering(true);
    setProgress(5);
    try {
      await updateDoc(projectRef, { status: 'rendering' });
      toast({ title: "Rendering started!" });

      // Simulate rendering time
      await new Promise(resolve => setTimeout(resolve, 5500)); // ~5s for progress bar
      
      await updateDoc(projectRef, { status: 'ready' });
      setProgress(100);
      toast({ title: "Rendering Complete!", description: "Your video is ready to be shared." });

    } catch (error) {
      console.error("Error during rendering:", error);
      toast({ variant: "destructive", title: "Error", description: "Failed to render the video." });
      setIsRendering(false);
    }
  }
  
  if (isProjectLoading) {
      return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/3" />
                    <Skeleton className="h-5 w-2/3" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <Skeleton className="h-24 w-full" />
                    <Skeleton className="h-32 w-full" />
                </CardContent>
            </Card>
            <div className="flex justify-end gap-2">
                <Skeleton className="h-10 w-32" />
            </div>
        </div>
      )
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Render Video</CardTitle>
          <CardDescription>
            Configure the final options and generate your translated video.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-4 rounded-md border p-4">
            <h3 className="font-semibold">Rendering Options</h3>
            <div className="flex items-center justify-between">
                <Label htmlFor="keep-ambience" className="flex items-center gap-2">
                    <Music className="h-5 w-5 text-muted-foreground" />
                    <span>Keep background audio/music (-12 dB)</span>
                </Label>
              <Switch id="keep-ambience" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
                <Label htmlFor="include-subtitles" className="flex items-center gap-2">
                    <Captions className="h-5 w-5 text-muted-foreground" />
                    <span>Burn subtitles into video</span>
                </Label>
              <Switch id="include-subtitles" />
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Progress</h3>
            <div className="rounded-md border p-6 text-center">
              {isComplete ? (
                 <div className="space-y-3">
                    <h4 className="text-xl font-semibold text-green-600">Rendering Complete!</h4>
                    <p className="text-muted-foreground">Your video is ready to be shared.</p>
                 </div>
              ) : isRendering ? (
                <div className="space-y-3">
                  <Progress value={progress} className="w-full" />
                  <p className="text-sm text-muted-foreground">{`Rendering... ${progress}%`}</p>
                </div>
              ) : (
                <div className="space-y-3">
                    <h4 className="text-lg font-semibold">Ready to Render</h4>
                    <p className="text-muted-foreground">Click the button below to start the rendering process.</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
       <div className="flex justify-end gap-2">
        {isComplete ? (
          <Link href={`/dashboard/projects/${project.id}/share`}>
            <Button>View Final Video <Wand className="h-4 w-4 ml-2" /></Button>
          </Link>
        ) : (
          <Button onClick={handleStartRendering} disabled={isRendering}>
            {isRendering ? <LoaderCircle className="h-4 w-4 mr-2 animate-spin" /> : <Wand className="h-4 w-4 mr-2" />}
            {isRendering ? 'Rendering...' : 'Start Rendering'}
          </Button>
        )}
      </div>
    </div>
  );
}
