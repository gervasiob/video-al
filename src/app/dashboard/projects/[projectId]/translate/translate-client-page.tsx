'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { languages } from '@/lib/mock-data';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import type { Project } from '@/lib/types';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { translateTranscriptions } from '@/ai/flows/translate-transcriptions';
import { Languages, LoaderCircle } from 'lucide-react';

export default function TranslateClientPage({ projectId }: { projectId: string }) {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const [selectedLangs, setSelectedLangs] = useState<string[]>([]);
  const [translatedPreviews, setTranslatedPreviews] = useState<Record<string, string>>({});
  const [isTranslating, setIsTranslating] = useState<string | null>(null);

  const projectRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading: isProjectLoading } = useDoc<Project>(projectRef);

  useEffect(() => {
    if (project?.targetLangs) {
      setSelectedLangs(project.targetLangs);
    }
  }, [project]);

  const handleLanguageToggle = async (langValue: string, checked: boolean) => {
    const newSelectedLangs = checked 
      ? [...selectedLangs, langValue]
      : selectedLangs.filter(l => l !== langValue);
    
    setSelectedLangs(newSelectedLangs);

    if (checked && !translatedPreviews[langValue] && project?.transcription) {
      setIsTranslating(langValue);
      try {
        const fullText = project.transcription.map(t => t.text).join('\n');
        const result = await translateTranscriptions({
          text: fullText,
          sourceLanguageCode: project.sourceLangConfirmed || project.sourceLangDetected,
          targetLanguageCode: langValue,
        });
        setTranslatedPreviews(prev => ({ ...prev, [langValue]: result.translatedText }));
      } catch (error) {
        console.error('Translation error:', error);
        toast({
          variant: 'destructive',
          title: 'Translation Failed',
          description: `Could not translate to ${langValue}.`,
        });
        // Revert selection on error
        setSelectedLangs(current => current.filter(l => l !== langValue));
      } finally {
        setIsTranslating(null);
      }
    }
  };

  const handleSaveChanges = async () => {
    if (!projectRef) return;
    try {
      await updateDoc(projectRef, {
        targetLangs: selectedLangs,
      });
      toast({
        title: 'Languages Saved!',
        description: 'Your target languages have been updated.',
      });
    } catch (error) {
      console.error('Error saving languages:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save the selected languages.',
      });
    }
  };

  const sourceLangLabel = languages.find(l => l.value === (project?.sourceLangConfirmed || project?.sourceLangDetected))?.label || project?.sourceLangDetected;
  
  // For preview, show the first selected language with a generated preview
  const previewLang = selectedLangs.find(lang => translatedPreviews[lang]);
  const previewLangLabel = languages.find(l => l.value === previewLang)?.label;

  if (isProjectLoading) {
    return (
        <Card>
            <CardHeader>
                <Skeleton className="h-8 w-1/4" />
                <Skeleton className="h-5 w-1/2" />
            </CardHeader>
            <CardContent className="grid md:grid-cols-3 gap-8">
                 <div className="md:col-span-1 space-y-4">
                    <Skeleton className="h-6 w-1/3" />
                    <Skeleton className="h-72 w-full" />
                 </div>
                 <div className="md:col-span-2 space-y-4">
                     <Skeleton className="h-6 w-1/3" />
                     <Skeleton className="h-72 w-full" />
                 </div>
            </CardContent>
        </Card>
    );
  }

  if (!project) {
    return <div>Project not found</div>;
  }
  
  if (!project.transcription || project.transcription.length === 0) {
     return (
        <div className="text-center py-16 border-dashed border-2 rounded-lg">
            <Languages className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No Transcription Found</h3>
            <p className="mt-1 text-sm text-muted-foreground">You need to generate a transcript before you can translate it.</p>
            <div className="mt-6">
                 <Link href={`/dashboard/projects/${project.id}/transcript`}>
                    <Button variant="outline">
                        Go to Transcription
                    </Button>
                </Link>
            </div>
        </div>
      );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Translate</CardTitle>
          <CardDescription>
            Select the languages you want to translate the video into. A preview will be generated automatically.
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
                      <Checkbox 
                        id={lang.value} 
                        checked={selectedLangs.includes(lang.value)}
                        onCheckedChange={(checked) => handleLanguageToggle(lang.value, !!checked)}
                        disabled={isTranslating === lang.value}
                      />
                      <Label htmlFor={lang.value} className="font-normal flex items-center">
                        {lang.label}
                        {isTranslating === lang.value && <LoaderCircle className="ml-2 h-4 w-4 animate-spin" />}
                      </Label>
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
                  <div className="text-sm pr-4 whitespace-pre-wrap">
                    {project.transcription.map(t => t.text).join('\n')}
                  </div>
                </ScrollArea>
              </div>
              <div className='space-y-2'>
                <h4 className='text-sm font-medium text-muted-foreground'>
                  {previewLang ? `${previewLangLabel} (AI Generated)` : 'Select a language to preview'}
                </h4>
                <Separator/>
                <ScrollArea className='h-60'>
                  <div className="text-sm pr-4 whitespace-pre-wrap">
                    {previewLang && translatedPreviews[previewLang] ? (
                      translatedPreviews[previewLang]
                    ) : (
                      <p className="text-muted-foreground italic">Translation will appear here...</p>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={handleSaveChanges}>Save Changes</Button>
         <Link href={`/dashboard/projects/${project.id}/voice-training`}>
          <Button disabled={selectedLangs.length === 0}>Save & Continue</Button>
        </Link>
      </div>
    </div>
  );
}
