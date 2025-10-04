import { useMemo, useState } from 'react';
import { Project, TeamMember, MonthlyGoal, Phase } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { DollarSign, Target, TrendingUp, Clock, ExternalLink, FileText, Settings, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { Button } from './ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';

interface DashboardPageProps {
  projects: Project[];
  teamMembers: TeamMember[];
  monthlyGoal: MonthlyGoal;
  onUpdateGoal: (goal: MonthlyGoal) => void;
  onUpdateProject: (project: Project) => void;
}

interface ProjectQuickView {
  id: string;
  name: string;
  status: string;
  currentPhase: {
    id: string;
    name: string;
    price: number;
    startDate?: string;
    endDate?: string;
    estimatedDays?: number;
    status: string;
  } | null;
  allPhases: Phase[];
  quotationLink?: string;
  remarks?: string;
}

export function DashboardPage({ projects, teamMembers, monthlyGoal, onUpdateGoal, onUpdateProject }: DashboardPageProps) {
  const [isGoalDialogOpen, setIsGoalDialogOpen] = useState(false);
  const [goalInput, setGoalInput] = useState(monthlyGoal.targetAmount.toString());
  const [selectedProject, setSelectedProject] = useState<ProjectQuickView | null>(null);
  const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false);
  const [selectedPhaseId, setSelectedPhaseId] = useState<string>('');
  const [selectedProjectStatus, setSelectedProjectStatus] = useState<string>('');
  const [dateRangeStart, setDateRangeStart] = useState('');
  const [dateRangeEnd, setDateRangeEnd] = useState('');

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const monthlyMetrics = useMemo(() => {
    let workloadTotal = 0;
    let deliveryTotal = 0;
    const deliveredPhases: Array<{ projectName: string; phaseName: string; price: number; endDate: string }> = [];

    projects.forEach((project) => {
      project.phases.forEach((phase) => {
        const phasePrice = phase.subTasks.reduce((sum, task) => sum + task.amount, 0);

        // Current month workload: phases that are in-progress
        if (phase.status === 'in-progress') {
          workloadTotal += phasePrice;
        }

        // Current month delivery: phases completed this month
        if (phase.status === 'completed' && phase.endDate) {
          const endDate = new Date(phase.endDate);
          if (endDate.getMonth() === currentMonth && endDate.getFullYear() === currentYear) {
            deliveryTotal += phasePrice;
            deliveredPhases.push({
              projectName: project.name,
              phaseName: phase.name,
              price: phasePrice,
              endDate: phase.endDate
            });
          }
        }
      });
    });

    const remaining = Math.max(0, monthlyGoal.targetAmount - deliveryTotal);
    const progressPercentage = monthlyGoal.targetAmount > 0 
      ? (deliveryTotal / monthlyGoal.targetAmount) * 100 
      : 0;

    return {
      workloadTotal,
      deliveryTotal,
      deliveredPhases,
      remaining,
      progressPercentage
    };
  }, [projects, currentMonth, currentYear, monthlyGoal]);

  const projectsByStatus = useMemo(() => {
    const active: ProjectQuickView[] = [];
    const completed: ProjectQuickView[] = [];
    const paused: ProjectQuickView[] = [];
    const cancelled: ProjectQuickView[] = [];
    const pendingOffers: Array<{ projectName: string; phaseName: string; price: number; estimatedDays?: number }> = [];

    projects.forEach((project) => {
      // Find current phase based on priority: in-progress > offer-sent > not-started
      let currentPhase = project.phases.find(p => p.status === 'in-progress');
      if (!currentPhase) {
        currentPhase = project.phases.find(p => p.status === 'offer-sent');
      }
      if (!currentPhase) {
        currentPhase = project.phases.find(p => p.status === 'not-started');
      }
      if (!currentPhase && project.phases.length > 0) {
        // If all completed or paused, show the last one
        currentPhase = project.phases[project.phases.length - 1];
      }

      // Collect all offer-sent phases
      project.phases.forEach((phase) => {
        if (phase.status === 'offer-sent') {
          pendingOffers.push({
            projectName: project.name,
            phaseName: phase.name,
            price: phase.subTasks.reduce((sum, task) => sum + task.amount, 0),
            estimatedDays: phase.estimatedDays
          });
        }
      });

      const projectView: ProjectQuickView = {
        id: project.id,
        name: project.name,
        status: project.status,
        currentPhase: currentPhase ? {
          id: currentPhase.id,
          name: currentPhase.name,
          price: currentPhase.subTasks.reduce((sum, task) => sum + task.amount, 0),
          startDate: currentPhase.startDate,
          endDate: currentPhase.endDate,
          estimatedDays: currentPhase.estimatedDays,
          status: currentPhase.status
        } : null,
        allPhases: project.phases,
        quotationLink: project.quotationLink,
        remarks: project.remarks
      };

      switch (project.status) {
        case 'active':
          active.push(projectView);
          break;
        case 'completed':
          completed.push(projectView);
          break;
        case 'paused':
          paused.push(projectView);
          break;
        case 'cancelled':
          cancelled.push(projectView);
          break;
      }
    });

    return { active, completed, paused, cancelled, pendingOffers };
  }, [projects]);

  const handleSaveGoal = () => {
    const amount = parseFloat(goalInput);
    if (!isNaN(amount) && amount > 0) {
      onUpdateGoal({ targetAmount: amount });
      setIsGoalDialogOpen(false);
    }
  };

  const handleOpenProjectDialog = (projectView: ProjectQuickView) => {
    setSelectedProject(projectView);
    setSelectedPhaseId(projectView.currentPhase?.id || '');
    setSelectedProjectStatus(projectView.status);
    setIsProjectDialogOpen(true);
  };

  const handleSaveProjectChanges = () => {
    if (!selectedProject) return;

    const project = projects.find(p => p.id === selectedProject.id);
    if (!project) return;

    const updatedProject = {
      ...project,
      status: selectedProjectStatus as any
    };

    onUpdateProject(updatedProject);
    setIsProjectDialogOpen(false);
  };

  const getStatusColor = (status: string) => {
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
      case 'cancelled':
        return 'bg-red-500/10 text-red-700 dark:text-red-400';
      case 'active':
        return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  const currentMonthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const ProjectTable = ({ projects: projectList }: { projects: ProjectQuickView[] }) => (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project Name</TableHead>
            <TableHead>Current Phase</TableHead>
            <TableHead>Phase Status</TableHead>
            <TableHead className="text-right">Phase Price</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>End Date</TableHead>
            <TableHead>Links</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {projectList.map((project) => (
            <TableRow key={project.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  {project.name}
                  <Badge className={getStatusColor(project.status)}>
                    {project.status}
                  </Badge>
                </div>
              </TableCell>
              <TableCell>
                {project.currentPhase ? project.currentPhase.name : 'No phases'}
              </TableCell>
              <TableCell>
                {project.currentPhase && (
                  <Badge className={getStatusColor(project.currentPhase.status)}>
                    {project.currentPhase.status.replace('-', ' ')}
                  </Badge>
                )}
              </TableCell>
              <TableCell className="text-right">
                {project.currentPhase 
                  ? `$${project.currentPhase.price.toLocaleString()}` 
                  : '-'}
              </TableCell>
              <TableCell>
                {project.currentPhase?.startDate 
                  ? new Date(project.currentPhase.startDate).toLocaleDateString()
                  : project.currentPhase?.estimatedDays 
                  ? `${project.currentPhase.estimatedDays} days`
                  : '-'}
              </TableCell>
              <TableCell>
                {project.currentPhase?.endDate 
                  ? new Date(project.currentPhase.endDate).toLocaleDateString()
                  : '-'}
              </TableCell>
              <TableCell>
                {project.quotationLink && (
                  <a
                    href={project.quotationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 hover:underline text-sm"
                  >
                    <FileText className="w-3 h-3" />
                    Quote
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </TableCell>
              <TableCell className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleOpenProjectDialog(project)}
                >
                  <MoreHorizontal className="w-4 h-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Dashboard</h1>
          <p className="text-muted-foreground">Quick overview of all projects and monthly metrics</p>
        </div>
        <Dialog open={isGoalDialogOpen} onOpenChange={setIsGoalDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Set Monthly Goal
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Monthly Goal</DialogTitle>
              <DialogDescription>
                Set your target revenue for {currentMonthName}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="goal">Target Amount ($)</Label>
                <Input
                  id="goal"
                  type="number"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="20000"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsGoalDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveGoal}>
                Save Goal
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Deliverable Projects by Date Range */}
      <Card>
        <CardHeader>
          <CardTitle>Deliverable Projects by Date Range</CardTitle>
          <CardDescription>Filter projects by expected delivery date</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={dateRangeStart}
                onChange={(e) => setDateRangeStart(e.target.value)}
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={dateRangeEnd}
                onChange={(e) => setDateRangeEnd(e.target.value)}
              />
            </div>
            <Button onClick={() => { setDateRangeStart(''); setDateRangeEnd(''); }} variant="outline">
              Clear
            </Button>
          </div>

          {dateRangeStart && dateRangeEnd && (() => {
            const start = new Date(dateRangeStart);
            const end = new Date(dateRangeEnd);
            const deliverable = projects.filter(project => 
              project.phases.some(phase => {
                if (phase.endDate) {
                  const phaseEnd = new Date(phase.endDate);
                  return phaseEnd >= start && phaseEnd <= end;
                }
                return false;
              })
            );

            return (
              <div className="space-y-2">
                <div className="text-sm">
                  Found <span className="font-semibold">{deliverable.length}</span> project(s) with deliverable phases between{' '}
                  {start.toLocaleDateString()} and {end.toLocaleDateString()}
                </div>
                {deliverable.length > 0 && (
                  <div className="space-y-2 mt-4">
                    {deliverable.map(project => {
                      const phasesInRange = project.phases.filter(phase => {
                        if (phase.endDate) {
                          const phaseEnd = new Date(phase.endDate);
                          return phaseEnd >= start && phaseEnd <= end;
                        }
                        return false;
                      });

                      return (
                        <div key={project.id} className="border rounded-lg p-3 bg-muted/30">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span>{project.name}</span>
                                <Badge variant="outline">{project.status}</Badge>
                              </div>
                              <div className="text-sm text-muted-foreground mt-1">
                                {phasesInRange.length} phase{phasesInRange.length !== 1 ? 's' : ''} deliverable in this range
                              </div>
                            </div>
                          </div>
                          <div className="mt-3 space-y-1">
                            {phasesInRange.map(phase => {
                              const phasePrice = phase.subTasks.reduce((sum, task) => sum + task.amount, 0);
                              return (
                                <div key={phase.id} className="flex items-center justify-between text-sm pl-4 py-1">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                    <span>{phase.name}</span>
                                    <Badge className="text-xs" variant="outline">{phase.status}</Badge>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="text-muted-foreground">
                                      Due: {phase.endDate ? new Date(phase.endDate).toLocaleDateString() : 'TBD'}
                                    </span>
                                    <span>${phasePrice.toLocaleString()}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}
        </CardContent>
      </Card>

      {/* Monthly Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Current Workload</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${monthlyMetrics.workloadTotal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Active phases this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Delivered This Month</CardTitle>
            <TrendingUp className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${monthlyMetrics.deliveryTotal.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Completed in {currentMonthName}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Monthly Goal</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${monthlyGoal.targetAmount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Target for {currentMonthName}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm">Remaining to Goal</CardTitle>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${monthlyMetrics.remaining.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {monthlyMetrics.remaining === 0 ? 'Goal achieved!' : 'To reach target'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Progress to Goal */}
      <Card>
        <CardHeader>
          <CardTitle>Progress to Monthly Goal</CardTitle>
          <CardDescription>
            ${monthlyMetrics.deliveryTotal.toLocaleString()} of ${monthlyGoal.targetAmount.toLocaleString()} 
            ({monthlyMetrics.progressPercentage.toFixed(1)}%)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={Math.min(monthlyMetrics.progressPercentage, 100)} className="h-4" />
        </CardContent>
      </Card>

      {/* Pending Offers */}
      {projectsByStatus.pendingOffers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Pending Offers</CardTitle>
            <CardDescription>Phases awaiting client approval</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {projectsByStatus.pendingOffers.map((offer, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                    <div>
                      <div>{offer.projectName}</div>
                      <div className="text-sm text-muted-foreground">{offer.phaseName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div>${offer.price.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">
                      {offer.estimatedDays ? `${offer.estimatedDays} days` : 'Timeline TBD'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delivered Phases This Month */}
      {monthlyMetrics.deliveredPhases.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Delivered This Month</CardTitle>
            <CardDescription>Phases completed in {currentMonthName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {monthlyMetrics.deliveredPhases.map((phase, idx) => (
                <div key={idx} className="flex items-center justify-between py-2 border-b last:border-0">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-green-600" />
                    <div>
                      <div>{phase.projectName}</div>
                      <div className="text-sm text-muted-foreground">{phase.phaseName}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div>${phase.price.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(phase.endDate).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Projects */}
      {projectsByStatus.active.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Active Projects</CardTitle>
            <CardDescription>Currently in progress</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectTable projects={projectsByStatus.active} />
          </CardContent>
        </Card>
      )}

      {/* Completed Projects */}
      {projectsByStatus.completed.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Completed Projects</CardTitle>
            <CardDescription>Successfully delivered</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectTable projects={projectsByStatus.completed} />
          </CardContent>
        </Card>
      )}

      {/* Paused Projects */}
      {projectsByStatus.paused.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Paused Projects</CardTitle>
            <CardDescription>Temporarily on hold</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectTable projects={projectsByStatus.paused} />
          </CardContent>
        </Card>
      )}

      {/* Cancelled Projects */}
      {projectsByStatus.cancelled.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Cancelled Projects</CardTitle>
            <CardDescription>Discontinued projects</CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectTable projects={projectsByStatus.cancelled} />
          </CardContent>
        </Card>
      )}

      {projects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">
            No projects available. Create your first project to see the dashboard.
          </p>
        </div>
      )}

      {/* Project Details Dialog */}
      <Dialog open={isProjectDialogOpen} onOpenChange={setIsProjectDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedProject?.name}</DialogTitle>
            <DialogDescription>View details and update project status</DialogDescription>
          </DialogHeader>
          
          {selectedProject && (
            <div className="space-y-6">
              {/* Remarks */}
              {selectedProject.remarks && (
                <div>
                  <Label>Remarks</Label>
                  <div className="mt-2 p-3 bg-muted rounded-md text-sm">
                    {selectedProject.remarks}
                  </div>
                </div>
              )}

              <Separator />

              {/* Project Status */}
              <div>
                <Label htmlFor="projectStatus">Project Status</Label>
                <Select
                  value={selectedProjectStatus}
                  onValueChange={setSelectedProjectStatus}
                >
                  <SelectTrigger id="projectStatus" className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="paused">Paused</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Current Phase Selector */}
              <div>
                <Label htmlFor="currentPhase">Current Phase</Label>
                <Select
                  value={selectedPhaseId}
                  onValueChange={setSelectedPhaseId}
                >
                  <SelectTrigger id="currentPhase" className="mt-2">
                    <SelectValue placeholder="Select current phase" />
                  </SelectTrigger>
                  <SelectContent>
                    {selectedProject.allPhases.map((phase) => (
                      <SelectItem key={phase.id} value={phase.id}>
                        {phase.name} - {phase.status.replace('-', ' ')} - $
                        {phase.subTasks.reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  This helps identify which phase to display in the overview
                </p>
              </div>

              {/* All Phases List */}
              <div>
                <Label>All Phases</Label>
                <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                  {selectedProject.allPhases.map((phase) => (
                    <div key={phase.id} className="flex items-center justify-between p-3 border rounded-md text-sm">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span>{phase.name}</span>
                          <Badge className={getStatusColor(phase.status)}>
                            {phase.status.replace('-', ' ')}
                          </Badge>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {phase.startDate && phase.endDate 
                            ? `${new Date(phase.startDate).toLocaleDateString()} → ${new Date(phase.endDate).toLocaleDateString()}`
                            : phase.estimatedDays
                            ? `Estimated: ${phase.estimatedDays} days`
                            : 'No timeline set'}
                        </div>
                      </div>
                      <div className="text-right">
                        ${phase.subTasks.reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsProjectDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveProjectChanges}>
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}