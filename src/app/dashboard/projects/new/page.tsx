'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UploadCloud, Link as LinkIcon } from 'lucide-react';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';

const formSchema = z
  .object({
    title: z.string().min(1, 'Project title is required.'),
    sourceType: z.enum(['upload', 'youtube']),
    youtubeUrl: z.string().optional(),
    file: z.any().optional(),
    rights: z.literal<boolean>(true, {
      errorMap: () => ({ message: 'You must confirm you have the rights to use this video.' }),
    }),
  })
  .refine(
    (data) => {
      if (data.sourceType === 'youtube') {
        return z.string().url('Please enter a valid YouTube URL.').min(1).safeParse(data.youtubeUrl).success;
      }
      return true;
    },
    {
      message: 'Please enter a valid YouTube URL.',
      path: ['youtubeUrl'],
    }
  )
   .refine(
    (data) => {
      if (data.sourceType === 'upload') {
        // Basic check for a file being present.
        return data.file && data.file.length > 0;
      }
      return true;
    },
    {
      message: 'Please select a file to upload.',
      path: ['file'],
    }
  );


export default function NewProjectPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      sourceType: 'upload',
      youtubeUrl: '',
      rights: false,
    },
  });

  const sourceType = form.watch('sourceType');

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'You must be logged in to create a project.',
      });
      return;
    }

    try {
      const newProject = {
        userId: user.uid,
        title: values.title,
        sourceType: values.sourceType,
        youtubeUrl: values.youtubeUrl || '',
        status: values.sourceType === 'upload' ? 'uploading' : 'idle',
        sourceLangDetected: '',
        targetLangs: [],
        hasRights: values.rights,
        requireConsent: true,
        speakers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const projectsCollection = collection(firestore, 'users', user.uid, 'projects');
      const docRef = await addDocumentNonBlocking(projectsCollection, newProject);

      toast({
        title: 'Project Created!',
        description: 'Your new project has been successfully created.',
      });

      router.push(`/dashboard/projects/${docRef.id}/speakers`);

    } catch (error) {
      console.error('Error creating project:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to create the project. Please try again.',
      });
    }
  }


  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Create a New Project</CardTitle>
              <CardDescription>Upload a video or provide a YouTube link to get started.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Q3 Marketing Report" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="sourceType"
                render={({ field }) => (
                  <FormItem>
                    <Tabs
                      value={field.value}
                      onValueChange={(value) => field.onChange(value as 'upload' | 'youtube')}
                      className="w-full"
                    >
                      <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="upload">
                          <UploadCloud className="mr-2 h-4 w-4" />
                          Upload Video
                        </TabsTrigger>
                        <TabsTrigger value="youtube">
                          <LinkIcon className="mr-2 h-4 w-4" />
                          YouTube URL
                        </TabsTrigger>
                      </TabsList>

                      <TabsContent value="upload">
                        <FormField
                            control={form.control}
                            name="file"
                            render={({ field: fileField }) => (
                                <FormItem>
                                <div className="mt-4 flex justify-center rounded-lg border border-dashed border-border px-6 py-10">
                                    <div className="text-center">
                                    <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                                    <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                                        <FormLabel
                                        htmlFor="file-upload"
                                        className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80"
                                        >
                                        <span>Upload a file</span>
                                        <FormControl>
                                            <Input
                                                id="file-upload"
                                                type="file"
                                                className="sr-only"
                                                {...form.register('file')}
                                            />
                                        </FormControl>
                                        </FormLabel>
                                        <p className="pl-1">or drag and drop</p>
                                    </div>
                                    <p className="text-xs leading-5 text-muted-foreground">MP4, MOV, WEBM up to 1GB</p>
                                    </div>
                                </div>
                                <FormMessage className='pt-2' />
                                </FormItem>
                            )}
                        />
                      </TabsContent>

                      <TabsContent value="youtube">
                        <FormField
                          control={form.control}
                          name="youtubeUrl"
                          render={({ field }) => (
                            <FormItem className="mt-4">
                              <FormLabel>YouTube Video URL</FormLabel>
                              <FormControl>
                                <Input placeholder="https://www.youtube.com/watch?v=..." {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </TabsContent>
                    </Tabs>
                  </FormItem>
                )}
              />
              
              <FormField
                  control={form.control}
                  name="rights"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                       <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel>
                           I have the rights to use this video for processing.
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" disabled={form.formState.isSubmitting || isUserLoading}>
                {form.formState.isSubmitting ? 'Creating...' : 'Create Project'}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
