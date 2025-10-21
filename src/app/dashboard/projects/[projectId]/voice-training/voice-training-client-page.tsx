'use client';

import { useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertTriangle, Sparkles, Upload, FileAudio, LoaderCircle, Users } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import type { Project, Speaker } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

// Mock environment variables
const REQUIRE_VOICE_CONSENT = true;
const NODE_ENV = 'development';

export default function VoiceTrainingClientPage({ projectId }: { projectId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [trainingSpeakerId, setTrainingSpeakerId] = useState<string | null>(null);

  const showDevWarning = !REQUIRE_VOICE_CONSENT && NODE_ENV === 'development';
  
  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading: isProjectLoading } = useDoc<Project>(projectRef);

  const handleTrainVoice = async (speakerId: string) => {
    if (!project || !projectRef) return;

    setTrainingSpeakerId(speakerId);
    toast({
      title: 'Starting Voice Training',
      description: `Training a custom voice for ${project.speakers.find(s => s.id === speakerId)?.displayName}. This will take a moment.`,
    });

    try {
      // Update speaker status to 'training'
      let speakers = project.speakers.map(s => 
        s.id === speakerId ? { ...s, voiceModelStatus: 'training' as const } : s
      );
      await updateDoc(projectRef, { speakers });

      // Simulate training time
      await new Promise(resolve => setTimeout(resolve, 5000));

      // Update speaker status to 'ready'
      speakers = speakers.map(s => 
        s.id === speakerId ? { ...s, voiceModelStatus: 'ready' as const } : s
      );
      await updateDoc(projectRef, { speakers, status: 'voice_training' });
      
      toast({
        title: 'Voice Training Complete!',
        description: `The custom voice model has been successfully created.`,
      });

    } catch (error) {
      console.error('Error during voice training simulation:', error);
      toast({
        variant: 'destructive',
        title: 'Training Failed',
        description: 'An error occurred during the voice training process.',
      });
    } finally {
      setTrainingSpeakerId(null);
    }
  };

  if (isProjectLoading) {
     return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-5 w-1/2" />
            </CardHeader>
            <CardContent className="space-y-8">
               <Skeleton className="h-48 w-full" />
               <Skeleton className="h-48 w-full" />
            </CardContent>
        </Card>
    );
  }

  if (!project) {
    return <div>Project not found</div>;
  }

  if (project.speakers.length === 0) {
     return (
        <div className="text-center py-16 border-dashed border-2 rounded-lg">
            <Users className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Speakers Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">You need to identify speakers before you can train their voices.</p>
            <div className="mt-6">
                 <Link href={`/dashboard/projects/${project.id}/speakers`}>
                    <Button variant="outline">
                        Go to Speakers
                    </Button>
                </Link>
            </div>
        </div>
      );
  }


  return (
    <div className="space-y-6">
      {showDevWarning && (
         <Alert variant="destructive" className="bg-yellow-50 border-yellow-200 text-yellow-800 dark:bg-yellow-900/50 dark:border-yellow-800 dark:text-yellow-300 [&>svg]:text-yellow-600">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Developer Mode Active</AlertTitle>
          <AlertDescription>
            Voices are being generated without explicit consent. This mode is for internal testing only.
          </AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Voice Training</CardTitle>
          <CardDescription>
            Train a unique voice for each speaker to use in the translated audio. Consent may be required.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {project.speakers.map(speaker => {
            const isTraining = trainingSpeakerId === speaker.id;
            const isReady = speaker.voiceModelStatus === 'ready';
            const buttonText = isTraining ? 'Training...' : isReady ? 'Re-train Voice' : 'Train Voice';

            return (
                <Card key={speaker.id} className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                    <h3 className="text-lg font-semibold">{speaker.displayName}</h3>
                    <div className="text-sm text-muted-foreground">Status: 
                        <Badge variant="outline" className="ml-2">
                        {isTraining ? 'Training' : speaker.voiceModelStatus.charAt(0).toUpperCase() + speaker.voiceModelStatus.slice(1)}
                        </Badge>
                    </div>
                    </div>
                    <Button size="sm" variant={isReady ? "secondary" : "default"} onClick={() => handleTrainVoice(speaker.id)} disabled={isTraining}>
                        {isTraining ? <LoaderCircle className="h-4 w-4 mr-2 animate-spin" /> : <Sparkles className="h-4 w-4 mr-2" />}
                        {buttonText}
                    </Button>
                </div>

                {REQUIRE_VOICE_CONSENT && (
                    <div className="mt-6 border-t pt-6 space-y-4">
                    <h4 className="font-medium">Consent Required</h4>
                    <div className="rounded-md border border-dashed p-6 text-center">
                        <FileAudio className="mx-auto h-10 w-10 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">Upload an audio file of the speaker giving consent.</p>
                        <Button variant="outline" className="mt-4" disabled>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload Consent File
                        </Button>
                    </div>
                    <div className="flex items-center space-x-2">
                        <Checkbox id={`consent-${speaker.id}`} disabled />
                        <Label htmlFor={`consent-${speaker.id}`}>
                        I confirm that the speaker has given explicit consent for their voice to be cloned.
                        </Label>
                    </div>
                    </div>
                )}
                </Card>
            )
          })}
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
         <Link href={`/dashboard/projects/${project.id}/render`}>
          <Button>Proceed to Rendering</Button>
        </Link>
      </div>
    </div>
  );
}
