'use client';

import Link from 'next/link';
import { useState } from 'react';
import { PlusCircle, MoreHorizontal, FolderKanban, Youtube, FileVideo, Trash2, Copy, Edit, LoaderCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuPortal,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/page-header';
import { Project, ProjectStatus } from '@/lib/types';
import { formatDistanceToNow } from 'date-fns';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, deleteDoc, addDoc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';

const statusStyles: Record<ProjectStatus, string> = {
  ready: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-800',
  rendering: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-800',
  translating: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-800',
  diarizing: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
  transcribing: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-800',
  uploading: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-800',
  error: 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-800',
  idle: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-800',
  voice_training: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-900/50 dark:text-indigo-300 dark:border-indigo-800',
};

function ProjectCardSkeleton() {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-5 w-20 mb-4" />
          <Skeleton className="h-4 w-1/2" />
        </CardContent>
        <CardFooter>
          <Skeleton className="h-10 w-full" />
        </CardFooter>
      </Card>
    );
}


export default function DashboardPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isDuplicating, setIsDuplicating] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);
  
  const projectsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'projects');
  }, [user, firestore]);

  const { data: projects, isLoading } = useCollection<Project>(projectsQuery);

  const formatDate = (date: Date | { seconds: number, nanoseconds: number }) => {
    if (!date) return '';
    const dateObj = date instanceof Date ? date : new Date(date.seconds * 1000);
    return formatDistanceToNow(dateObj, { addSuffix: true });
  }

  const openDeleteDialog = (projectId: string) => {
    setProjectToDelete(projectId);
    setDialogOpen(true);
  };

  const handleDeleteProject = async () => {
    if (!user || !projectToDelete) return;
    setIsDeleting(projectToDelete);
    try {
      const projectRef = doc(firestore, 'users', user.uid, 'projects', projectToDelete);
      await deleteDoc(projectRef);
      toast({
        title: "Project deleted",
        description: "The project has been successfully deleted.",
      });
    } catch (error) {
      console.error("Error deleting project: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete the project.",
      });
    } finally {
      setIsDeleting(null);
      setDialogOpen(false);
      setProjectToDelete(null);
    }
  };

  const handleDuplicateProject = async (originalProject: Project) => {
    if (!user) return;
    setIsDuplicating(originalProject.id);
    try {
      const { id, ...projectData } = originalProject;
      const newProject = {
        ...projectData,
        title: `${originalProject.title} (Copia)`,
        status: 'idle' as ProjectStatus,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const projectsCollection = collection(firestore, 'users', user.uid, 'projects');
      await addDoc(projectsCollection, newProject);
      toast({
        title: "Project duplicated",
        description: "The project has been successfully duplicated.",
      });
    } catch (error) {
      console.error("Error duplicating project: ", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to duplicate the project.",
      });
    } finally {
      setIsDuplicating(null);
    }
  };

  return (
    <>
      <PageHeader title="Projects">
        <Link href="/dashboard/projects/new">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </Link>
      </PageHeader>
      
      {isLoading && (
         <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(4)].map((_, i) => <ProjectCardSkeleton key={i} />)}
        </div>
      )}

      {!isLoading && projects && projects.length === 0 && (
        <div className="text-center py-16 border-dashed border-2 rounded-lg">
            <FolderKanban className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-medium">No projects yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Get started by creating your first video project.</p>
            <div className="mt-6">
                 <Link href="/dashboard/projects/new">
                    <Button>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        New Project
                    </Button>
                </Link>
            </div>
        </div>
      )}

      {!isLoading && projects && projects.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {projects.map((project) => (
            <Card key={project.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-lg font-medium truncate pr-2">{project.title}</CardTitle>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button aria-haspopup="true" size="icon" variant="ghost" disabled={isDeleting === project.id || isDuplicating === project.id}>
                         {(isDeleting === project.id || isDuplicating === project.id) ? (
                          <LoaderCircle className="h-4 w-4 animate-spin" />
                        ) : (
                          <MoreHorizontal className="h-4 w-4" />
                        )}
                        <span className="sr-only">Toggle menu</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href={`/dashboard/projects/${project.id}/edit`}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit
                        </Link>
                      </DropdownMenuItem>
                       <DropdownMenuSub>
                        <DropdownMenuSubTrigger>
                            <FileVideo className="mr-2 h-4 w-4" />
                            Source
                        </DropdownMenuSubTrigger>
                         <DropdownMenuPortal>
                            <DropdownMenuSubContent>
                                {project.sourceType === 'youtube' ? (
                                    <DropdownMenuItem disabled>
                                        <Youtube className="mr-2 h-4 w-4"/>
                                        <span className="truncate">{project.youtubeUrl}</span>
                                    </DropdownMenuItem>
                                ) : (
                                    <DropdownMenuItem disabled>
                                        <FileVideo className="mr-2 h-4 w-4"/>
                                        <span className="truncate">{project.sourceVideoPath || 'Uploaded file'}</span>
                                    </DropdownMenuItem>
                                )}
                            </DropdownMenuSubContent>
                        </DropdownMenuPortal>
                      </DropdownMenuSub>
                      <DropdownMenuItem onClick={() => handleDuplicateProject(project)} disabled={isDuplicating === project.id}>
                        <Copy className="mr-2 h-4 w-4" />
                        Duplicate
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="text-red-600 focus:text-red-600 focus:bg-red-50" onClick={() => openDeleteDialog(project.id)} disabled={isDeleting === project.id}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
              </CardHeader>
              <CardContent>
                <Badge variant="outline" className={statusStyles[project.status]}>
                  {project.status.replace('_', ' ')}
                </Badge>
                <p className="text-xs text-muted-foreground mt-4">
                  Last updated {formatDate(project.updatedAt)}
                </p>
              </CardContent>
              <CardFooter>
                 <Link href={`/dashboard/projects/${project.id}`} className="w-full">
                  <Button className="w-full" variant="outline">
                      View Project
                  </Button>
                 </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
       <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete your
              project and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProject} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isDeleting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : null}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
