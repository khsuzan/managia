import { useMemo, useState } from 'react';
import { Project, TeamMember } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { User, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface DeveloperOverviewPageProps {
  projects: Project[];
  teamMembers: TeamMember[];
}

interface DeveloperProject {
  projectId: string;
  projectName: string;
  phaseName: string;
  phaseStatus: string;
  taskName: string;
  amount: number;
  isCompleted: boolean;
  endDate?: string;
}

interface DeveloperInfo {
  id: string;
  name: string;
  fullName: string;
  status: string;
  projects: DeveloperProject[];
  totalEarned: number;
  totalRemaining: number;
  monthlyEarned: number;
}

export function DeveloperOverviewPage({ projects, teamMembers }: DeveloperOverviewPageProps) {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const monthName = new Date(selectedYear, selectedMonth).toLocaleDateString('en-US', { 
    month: 'long', 
    year: 'numeric' 
  });

  const handlePreviousMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(selectedYear - 1);
    } else {
      setSelectedMonth(selectedMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(selectedYear + 1);
    } else {
      setSelectedMonth(selectedMonth + 1);
    }
  };

  const handleCurrentMonth = () => {
    setSelectedMonth(currentDate.getMonth());
    setSelectedYear(currentDate.getFullYear());
  };

  const developerData = useMemo(() => {
    const data: Record<string, DeveloperInfo> = {};

    // Initialize all team members
    teamMembers.forEach((member) => {
      data[member.id] = {
        id: member.id,
        name: member.name,
        fullName: member.fullName,
        status: member.status,
        projects: [],
        totalEarned: 0,
        totalRemaining: 0,
        monthlyEarned: 0
      };
    });

    // Process all projects and phases
    projects.forEach((project) => {
      project.phases.forEach((phase) => {
        phase.subTasks.forEach((task) => {
          if (data[task.assignedDeveloperId]) {
            const isCompleted = phase.status === 'completed';
            
            data[task.assignedDeveloperId].projects.push({
              projectId: project.id,
              projectName: project.name,
              phaseName: phase.name,
              phaseStatus: phase.status,
              taskName: task.name,
              amount: task.amount,
              isCompleted,
              endDate: phase.endDate
            });

            if (isCompleted) {
              data[task.assignedDeveloperId].totalEarned += task.amount;

              // Check if completed in selected month
              if (phase.endDate) {
                const endDate = new Date(phase.endDate);
                if (endDate.getMonth() === selectedMonth && endDate.getFullYear() === selectedYear) {
                  data[task.assignedDeveloperId].monthlyEarned += task.amount;
                }
              }
            } else {
              data[task.assignedDeveloperId].totalRemaining += task.amount;
            }
          }
        });
      });
    });

    // Convert to array and sort by monthly earnings (descending), then by number of projects
    return Object.values(data).sort((a, b) => {
      if (b.monthlyEarned !== a.monthlyEarned) {
        return b.monthlyEarned - a.monthlyEarned;
      }
      return b.projects.length - a.projects.length;
    });
  }, [projects, teamMembers, selectedMonth, selectedYear]);

  const monthlyTotal = useMemo(() => {
    return developerData.reduce((sum, dev) => sum + dev.monthlyEarned, 0);
  }, [developerData]);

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
      default:
        return 'bg-gray-500/10 text-gray-700 dark:text-gray-400';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Developer Overview</h1>
        <p className="text-muted-foreground">
          Project assignments and earnings by developer
        </p>
      </div>

      {/* Month Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3>Selected Month</h3>
              <p className="text-sm text-muted-foreground">View earnings and assignments by month</p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handlePreviousMonth}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="min-w-[160px] text-center">
                <div className="text-xl">{monthName}</div>
                <div className="text-sm text-muted-foreground">
                  Total: ${monthlyTotal.toLocaleString()}
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={handleNextMonth}>
                <ChevronRight className="w-4 h-4" />
              </Button>
              {(selectedMonth !== currentDate.getMonth() || selectedYear !== currentDate.getFullYear()) && (
                <Button variant="outline" size="sm" onClick={handleCurrentMonth}>
                  Current Month
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {developerData.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No team members found
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {developerData.map((dev) => {
            // Group projects by project name
            const projectGroups = dev.projects.reduce((acc, proj) => {
              if (!acc[proj.projectName]) {
                acc[proj.projectName] = [];
              }
              acc[proj.projectName].push(proj);
              return acc;
            }, {} as Record<string, DeveloperProject[]>);

            // Filter monthly completed tasks
            const monthlyTasks = dev.projects.filter(proj => {
              if (proj.isCompleted && proj.endDate) {
                const endDate = new Date(proj.endDate);
                return endDate.getMonth() === selectedMonth && endDate.getFullYear() === selectedYear;
              }
              return false;
            });

            return (
              <Card key={dev.id} className="border-2">
                <CardHeader className="bg-muted/30">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
                        <User className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {dev.name}
                          <span className="text-sm text-muted-foreground">#{dev.id}</span>
                          <Badge variant={dev.status === 'regular' ? 'default' : 'outline'}>
                            {dev.status}
                          </Badge>
                        </CardTitle>
                        <CardDescription>
                          {Object.keys(projectGroups).length} project{Object.keys(projectGroups).length !== 1 ? 's' : ''} • {dev.projects.length} task{dev.projects.length !== 1 ? 's' : ''}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">Earned in {monthName}</div>
                      <div className="text-2xl text-green-600">${dev.monthlyEarned.toLocaleString()}</div>
                      {monthlyTasks.length > 0 && (
                        <div className="text-sm text-muted-foreground mt-1">
                          {monthlyTasks.length} task{monthlyTasks.length !== 1 ? 's' : ''} completed
                        </div>
                      )}
                      {dev.totalRemaining > 0 && (
                        <>
                          <div className="text-sm text-muted-foreground mt-2">Remaining</div>
                          <div className="text-xl text-blue-600">${dev.totalRemaining.toLocaleString()}</div>
                        </>
                      )}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-6">
                  {dev.projects.length === 0 ? (
                    <div className="text-center py-4 text-muted-foreground">
                      No projects assigned
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(projectGroups).map(([projectName, projectTasks]) => {
                        const projectEarned = projectTasks
                          .filter(t => t.isCompleted)
                          .reduce((sum, t) => sum + t.amount, 0);
                        const projectRemaining = projectTasks
                          .filter(t => !t.isCompleted)
                          .reduce((sum, t) => sum + t.amount, 0);
                        const projectTotal = projectEarned + projectRemaining;
                        
                        const projectMonthlyEarned = projectTasks
                          .filter(t => {
                            if (t.isCompleted && t.endDate) {
                              const endDate = new Date(t.endDate);
                              return endDate.getMonth() === selectedMonth && endDate.getFullYear() === selectedYear;
                            }
                            return false;
                          })
                          .reduce((sum, t) => sum + t.amount, 0);

                        return (
                          <div key={projectName} className="border rounded-lg p-4 space-y-3">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4>{projectName}</h4>
                                <p className="text-sm text-muted-foreground">
                                  {projectTasks.length} task{projectTasks.length !== 1 ? 's' : ''} • Total: ${projectTotal.toLocaleString()}
                                </p>
                              </div>
                              <div className="text-right text-sm">
                                {projectMonthlyEarned > 0 && (
                                  <div className="text-green-600 mb-1">
                                    This month: ${projectMonthlyEarned.toLocaleString()}
                                  </div>
                                )}
                                <div className="text-green-600">
                                  Earned: ${projectEarned.toLocaleString()}
                                </div>
                                {projectRemaining > 0 && (
                                  <div className="text-blue-600">
                                    Pending: ${projectRemaining.toLocaleString()}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2">
                              {projectTasks.map((task, idx) => (
                                <div
                                  key={`${task.projectId}-${task.phaseName}-${idx}`}
                                  className="flex items-center justify-between p-2 bg-muted/50 rounded text-sm"
                                >
                                  <div className="flex items-center gap-2 flex-1">
                                    <span className="text-muted-foreground">{task.phaseName}</span>
                                    <span>•</span>
                                    <span>{task.taskName}</span>
                                    <Badge className={getStatusColor(task.phaseStatus)} variant="outline">
                                      {task.phaseStatus.replace('-', ' ')}
                                    </Badge>
                                  </div>
                                  <div className={task.isCompleted ? 'text-green-600' : 'text-blue-600'}>
                                    ${task.amount.toLocaleString()}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}