'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { getMockProject } from '@/lib/mock-data';
import { Wand, Music, Captions } from 'lucide-react';
import Link from 'next/link';

export default function RenderPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);
  const [progress, setProgress] = useState(0);
  const [isRendering, setIsRendering] = useState(false);
  const [isComplete, setIsComplete] = useState(project?.status === 'ready');

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isRendering && progress < 100) {
      timer = setInterval(() => {
        setProgress(prev => {
          if (prev >= 100) {
            clearInterval(timer);
            setIsRendering(false);
            setIsComplete(true);
            return 100;
          }
          return prev + 5;
        });
      }, 500);
    }
    return () => clearInterval(timer);
  }, [isRendering, progress]);
  
  useEffect(() => {
    if (project?.status === 'rendering') {
        setIsRendering(true);
        setProgress(35); // Initial progress for demo
    }
  }, [project?.status]);

  const handleStartRendering = () => {
    setIsRendering(true);
    setProgress(5);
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
          <Link href={`/dashboard/projects/${params.projectId}/share`}>
            <Button>View Final Video <Wand className="h-4 w-4 ml-2" /></Button>
          </Link>
        ) : (
          <Button onClick={handleStartRendering} disabled={isRendering}>
            <Wand className="h-4 w-4 mr-2" />
            {isRendering ? 'Rendering...' : 'Start Rendering'}
          </Button>
        )}
      </div>
    </div>
  );
}
