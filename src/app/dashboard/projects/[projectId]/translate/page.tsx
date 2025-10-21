'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getMockProject, languages } from '@/lib/mock-data';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';

export default function TranslatePage({ params }: { params: { projectId: string } }) {
  const project = getMockProject(params.projectId);

  if (!project || !project.transcription) {
    return <div>Project or transcription not found</div>;
  }
  
  const sourceLangLabel = languages.find(l => l.value === project.sourceLangDetected)?.label || project.sourceLangDetected;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Translate</CardTitle>
          <CardDescription>
            Select the languages you want to translate the video into.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-4">
            <h3 className="font-semibold">Target Languages</h3>
            <ScrollArea className="h-72 rounded-md border p-4">
              <div className="space-y-3">
                {languages
                  .filter(l => l.value !== project.sourceLangDetected)
                  .map(lang => (
                    <div key={lang.value} className="flex items-center space-x-2">
                      <Checkbox id={lang.value} />
                      <Label htmlFor={lang.value} className="font-normal">{lang.label}</Label>
                    </div>
                  ))}
              </div>
            </ScrollArea>
          </div>
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-semibold">Translation Preview</h3>
            <div className="grid grid-cols-2 gap-4 rounded-md border p-4 h-72">
              <div className='space-y-2'>
                <h4 className='text-sm font-medium text-muted-foreground'>{sourceLangLabel}</h4>
                <Separator/>
                <ScrollArea className='h-60'>
                  <div className="text-sm pr-4">
                    {project.transcription.map(t => <p key={t.id} className="mb-2">{t.text}</p>)}
                  </div>
                </ScrollArea>
              </div>
              <div className='space-y-2'>
                <h4 className='text-sm font-medium text-muted-foreground'>Spanish (Spain) (AI Generated)</h4>
                <Separator/>
                <ScrollArea className='h-60'>
                  <div className="text-sm pr-4">
                    {project.transcription.map(t => <p key={t.id} className="mb-2">{t.text.split(' ').reverse().join(' ')}</p>)}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
         <Link href={`/dashboard/projects/${params.projectId}/voice-training`}>
          <Button>Confirm Languages & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
