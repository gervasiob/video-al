
'use client';

import { useRouter, useParams } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UploadCloud, Link as LinkIcon, LoaderCircle } from 'lucide-react';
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
import { useEffect } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Project } from '@/lib/types';
import Link from 'next/link';

const formSchema = z
  .object({
    title: z.string().min(1, 'Project title is required.'),
    sourceType: z.enum(['upload', 'youtube']),
    youtubeUrl: z.string().optional(),
    file: z.any().optional(),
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
  );


export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.projectId as string;
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  const projectRef = useMemoFirebase(() => {
    if (!user || !projectId) return null;
    return doc(firestore, 'users', user.uid, 'projects', projectId);
  }, [user, firestore, projectId]);

  const { data: project, isLoading: isProjectLoading } = useDoc<Project>(projectRef);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      sourceType: 'upload',
      youtubeUrl: '',
    },
  });

  useEffect(() => {
    if (project) {
      form.reset({
        title: project.title,
        sourceType: project.sourceType,
        youtubeUrl: project.youtubeUrl || '',
      });
    }
  }, [project, form]);


  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!projectRef) return;

    try {
      const updatedData: Partial<Project> = {
        title: values.title,
        sourceType: values.sourceType,
        youtubeUrl: values.sourceType === 'youtube' ? values.youtubeUrl : '',
        updatedAt: new Date(),
      };
      
      // If sourceType is 'upload', we don't clear the existing sourceVideoPath
      if (values.sourceType === 'upload' && values.file?.[0]) {
        // Here you would handle the file upload and get the new sourceVideoPath
        // For now, we'll just log it and not change the path
        console.log("New file selected, upload logic not implemented yet.", values.file[0]);
        toast({
          title: "File Upload Not Implemented",
          description: "Updating file is not supported in this version.",
        })
      }


      await updateDoc(projectRef, updatedData);

      toast({
        title: 'Project Updated!',
        description: 'Your project has been successfully updated.',
      });

      router.push(`/dashboard/projects/${projectId}`);

    } catch (error) {
      console.error('Error updating project:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to update the project. Please try again.',
      });
    }
  }

  if (isProjectLoading) {
      return (
        <div className="flex justify-center items-start pt-10">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-1/4" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                     <div className="space-y-2">
                        <Skeleton className="h-10 w-full rounded-md" />
                         <Skeleton className="h-40 w-full" />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                    <Skeleton className="h-10 w-32" />
                </CardFooter>
            </Card>
        </div>
      )
  }

  if (!project) {
      return (
          <div className="flex justify-center items-start pt-10">
              <Card className="w-full max-w-2xl text-center">
                  <CardHeader>
                      <CardTitle>Project Not Found</CardTitle>
                      <CardDescription>This project could not be found. It might have been deleted.</CardDescription>
                  </CardHeader>
                  <CardContent>
                       <Link href="/dashboard">
                          <Button variant="outline">Go to Dashboard</Button>
                        </Link>
                  </CardContent>
              </Card>
          </div>
      )
  }


  return (
    <div className="flex justify-center items-start pt-10">
      <Card className="w-full max-w-2xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Edit Project</CardTitle>
              <CardDescription>Update your project details below.</CardDescription>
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

              <Controller
                control={form.control}
                name="sourceType"
                render={({ field }) => (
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
                        render={() => (
                          <FormItem>
                            <div className="mt-4 flex justify-center rounded-lg border border-dashed border-border px-6 py-10">
                              <div className="text-center">
                                <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
                                <div className="mt-4 flex text-sm leading-6 text-muted-foreground">
                                  <FormLabel
                                    htmlFor="file-upload"
                                    className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/80"
                                  >
                                    <span>Upload a new file</span>
                                    <FormControl>
                                      <Input id="file-upload" type="file" className="sr-only" {...form.register('file')} />
                                    </FormControl>
                                  </FormLabel>
                                  <p className="pl-1">or drag and drop</p>
                                </div>
                                <p className="text-xs leading-5 text-muted-foreground">MP4, MOV, WEBM up to 1GB</p>
                                {project.sourceVideoPath && <p className='text-xs mt-2 text-foreground'>Current: {project.sourceVideoPath}</p>}
                              </div>
                            </div>
                             <FormDescription>Uploading a new file is not yet supported. This is a placeholder.</FormDescription>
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
                )}
              />
            </CardContent>
            <CardFooter className="flex justify-between">
              <Link href="/dashboard">
                <Button variant="outline">Cancel</Button>
              </Link>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>
    </div>
  );
}
