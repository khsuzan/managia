import { useState } from 'react';
import { Project, TeamMember } from '../types';
import { Button } from './ui/button';
import { Plus, ExternalLink, FileText, Video, Edit, Trash2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { ProjectFormPage } from './ProjectFormPage';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

interface ProjectsPageProps {
  projects: Project[];
  teamMembers: TeamMember[];
  onAddProject: (project: Project) => void;
  onUpdateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
}

export function ProjectsPage({ projects, teamMembers, onAddProject, onUpdateProject, onDeleteProject }: ProjectsPageProps) {
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);
  const [isFormView, setIsFormView] = useState(false);

  const handleAddNew = () => {
    setEditingProject(null);
    setIsFormView(true);
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setIsFormView(true);
  };

  const handleSave = (project: Project) => {
    if (editingProject) {
      onUpdateProject(project);
    } else {
      onAddProject(project);
    }
    setIsFormView(false);
    setEditingProject(null);
  };

  const handleCancel = () => {
    setIsFormView(false);
    setEditingProject(null);
  };

  const handleDeleteConfirm = () => {
    if (deletingProject) {
      onDeleteProject(deletingProject.id);
      setDeletingProject(null);
    }
  };

  const calculateTotalBudget = (project: Project) => {
    return project.phases.reduce((sum, phase) => {
      const phaseTotal = phase.subTasks.reduce((taskSum, task) => taskSum + task.amount, 0);
      return sum + phaseTotal;
    }, 0);
  };

  const getPhaseStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'in-progress':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'offer-sent':
        return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'paused':
        return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
      case 'not-started':
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  const getProjectStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'active':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'paused':
        return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 dark:text-red-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  // Show form view
  if (isFormView) {
    return (
      <ProjectFormPage
        project={editingProject}
        teamMembers={teamMembers}
        onSave={handleSave}
        onCancel={handleCancel}
      />
    );
  }

  // Show list view
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Projects</h1>
          <p className="text-muted-foreground">
            Manage all your development projects
          </p>
        </div>
        <Button onClick={handleAddNew}>
          <Plus className="w-4 h-4 mr-2" />
          New Project
        </Button>
      </div>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">No projects yet. Create your first project to get started.</p>
            <Button onClick={handleAddNew}>
              <Plus className="w-4 h-4 mr-2" />
              Create First Project
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {projects.map((project, index) => {
            const totalBudget = calculateTotalBudget(project);
            const completedPhases = project.phases.filter(p => p.status === 'completed').length;
            const inProgressPhases = project.phases.filter(p => p.status === 'in-progress').length;
            const offerSentPhases = project.phases.filter(p => p.status === 'offer-sent').length;

            return (
              <Card key={project.id} className="border-2">
                <CardHeader className="bg-muted/30">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-primary-foreground">
                          {index + 1}
                        </div>
                        <CardTitle>{project.name}</CardTitle>
                        <Badge className={getProjectStatusColor(project.status)}>
                          {project.status}
                        </Badge>
                      </div>
                      <CardDescription className="flex items-center gap-4">
                        <span>Created: {new Date(project.createdDate).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Total Budget: ${totalBudget.toLocaleString()}</span>
                        <span>•</span>
                        <span>{project.phases.length} Phases</span>
                      </CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEdit(project)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeletingProject(project)}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-6 space-y-4">
                  {/* Links */}
                  {(project.videoMeetingLink || project.quotationLink) && (
                    <div className="flex gap-4">
                      {project.videoMeetingLink && (
                        <a
                          href={project.videoMeetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <Video className="w-4 h-4" />
                          Video Meeting
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {project.quotationLink && (
                        <a
                          href={project.quotationLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm text-blue-600 hover:underline"
                        >
                          <FileText className="w-4 h-4" />
                          Quotation
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  )}

                  {/* Remarks */}
                  {project.remarks && (
                    <div className="p-3 bg-muted rounded-md">
                      <p className="text-sm">{project.remarks}</p>
                    </div>
                  )}

                  {/* Phase Progress */}
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded"></div>
                      <span>{completedPhases} Completed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded"></div>
                      <span>{inProgressPhases} In Progress</span>
                    </div>
                    {offerSentPhases > 0 && (
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-purple-500 rounded"></div>
                        <span>{offerSentPhases} Pending Approval</span>
                      </div>
                    )}
                  </div>

                  {/* Phases List */}
                  <div className="space-y-3">
                    <h4 className="text-sm">Phases:</h4>
                    <div className="space-y-2">
                      {project.phases.map((phase, phaseIdx) => {
                        const phasePrice = phase.subTasks.reduce((sum, task) => sum + task.amount, 0);
                        return (
                          <div
                            key={phase.id}
                            className="flex items-center justify-between p-3 border rounded-md bg-card hover:bg-muted/50 transition-colors"
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <span className="text-sm text-muted-foreground w-6">{phaseIdx + 1}.</span>
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <span>{phase.name}</span>
                                  <Badge className={getPhaseStatusColor(phase.status)} variant="outline">
                                    {phase.status.replace('-', ' ')}
                                  </Badge>
                                </div>
                                <div className="text-sm text-muted-foreground mt-1">
                                  {phase.startDate && phase.endDate
                                    ? `${new Date(phase.startDate).toLocaleDateString()} → ${new Date(phase.endDate).toLocaleDateString()}`
                                    : phase.estimatedDays
                                    ? `Estimated: ${phase.estimatedDays} days`
                                    : 'Timeline not set'}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div>${phasePrice.toLocaleString()}</div>
                              <div className="text-sm text-muted-foreground">
                                {phase.subTasks.length} task{phase.subTasks.length !== 1 ? 's' : ''}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingProject} onOpenChange={(open) => !open && setDeletingProject(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Project</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingProject?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
