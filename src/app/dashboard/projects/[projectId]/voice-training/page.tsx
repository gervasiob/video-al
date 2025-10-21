'use client';

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { getMockProject } from '@/lib/mock-data';
import { AlertTriangle, Sparkles, Upload, FileAudio } from 'lucide-react';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';

// Mock environment variables
const REQUIRE_VOICE_CONSENT = true;
const NODE_ENV = 'development';

export default function VoiceTrainingPage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project) {
    return <div>Project not found</div>;
  }
  
  const showDevWarning = !REQUIRE_VOICE_CONSENT && NODE_ENV === 'development';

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
          {project.speakers.map(speaker => (
            <Card key={speaker.id} className="p-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{speaker.displayName}</h3>
                  <p className="text-sm text-muted-foreground">Status: 
                    <Badge variant="outline" className="ml-2">
                      {speaker.voiceModelStatus.charAt(0).toUpperCase() + speaker.voiceModelStatus.slice(1)}
                    </Badge>
                  </p>
                </div>
                <Button size="sm" variant={speaker.voiceModelStatus === 'ready' ? "secondary" : "default"} disabled={speaker.voiceModelStatus === 'training'}>
                  <Sparkles className="h-4 w-4 mr-2" />
                  {speaker.voiceModelStatus === 'ready' ? 'Re-train Voice' : 'Train Voice'}
                </Button>
              </div>

              {REQUIRE_VOICE_CONSENT && (
                <div className="mt-6 border-t pt-6 space-y-4">
                  <h4 className="font-medium">Consent Required</h4>
                  <div className="rounded-md border border-dashed p-6 text-center">
                    <FileAudio className="mx-auto h-10 w-10 text-muted-foreground" />
                    <p className="mt-2 text-sm text-muted-foreground">Upload an audio file of the speaker giving consent.</p>
                    <Button variant="outline" className="mt-4">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Consent File
                    </Button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox id={`consent-${speaker.id}`} />
                    <Label htmlFor={`consent-${speaker.id}`}>
                      I confirm that the speaker has given explicit consent for their voice to be cloned.
                    </Label>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
         <Link href={`/dashboard/projects/${params.projectId}/render`}>
          <Button>Proceed to Rendering</Button>
        </Link>
      </div>
    </div>
  );
}
