import { useMemo } from 'react';
import { Project, TeamMember } from '../types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Layers } from 'lucide-react';

interface PhaseProgressPageProps {
  projects: Project[];
  teamMembers: TeamMember[];
}

interface PhaseProject {
  projectName: string;
  projectId: string;
  status: string;
  amount: number;
  startDate?: string;
  endDate?: string;
  estimatedDays?: number;
  developers: string[];
}

interface PhaseGroup {
  phaseName: string;
  projects: PhaseProject[];
  totalAmount: number;
  activeCount: number;
  completedCount: number;
  otherCount: number;
}

export function PhaseProgressPage({ projects, teamMembers }: PhaseProgressPageProps) {
  const phaseGroups = useMemo(() => {
    const groups: Record<string, PhaseGroup> = {};

    projects.forEach((project) => {
      project.phases.forEach((phase) => {
        const phaseName = phase.name;
        
        if (!groups[phaseName]) {
          groups[phaseName] = {
            phaseName,
            projects: [],
            totalAmount: 0,
            activeCount: 0,
            completedCount: 0,
            otherCount: 0
          };
        }

        const phaseAmount = phase.subTasks.reduce((sum, task) => sum + task.amount, 0);
        const developers = phase.subTasks.map(task => {
          const dev = teamMembers.find(m => m.id === task.assignedDeveloperId);
          return dev ? dev.name : 'Unknown';
        });

        groups[phaseName].projects.push({
          projectName: project.name,
          projectId: project.id,
          status: phase.status,
          amount: phaseAmount,
          startDate: phase.startDate,
          endDate: phase.endDate,
          estimatedDays: phase.estimatedDays,
          developers
        });

        groups[phaseName].totalAmount += phaseAmount;

        // Count by status
        if (phase.status === 'in-progress') {
          groups[phaseName].activeCount++;
        } else if (phase.status === 'completed') {
          groups[phaseName].completedCount++;
        } else {
          groups[phaseName].otherCount++;
        }
      });
    });

    // Convert to array and sort by number of active projects (descending), then by total amount
    return Object.values(groups).sort((a, b) => {
      if (b.activeCount !== a.activeCount) {
        return b.activeCount - a.activeCount;
      }
      return b.totalAmount - a.totalAmount;
    });
  }, [projects, teamMembers]);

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

  const getPhaseIcon = (phaseName: string) => {
    // Return different colors for different phase types
    const colors: Record<string, string> = {
      'R&D': 'bg-purple-500',
      'UI/UX': 'bg-pink-500',
      'Frontend': 'bg-blue-500',
      'Backend': 'bg-green-500',
      'AI': 'bg-orange-500',
      'Deploy': 'bg-red-500',
      'Testing': 'bg-yellow-500'
    };
    return colors[phaseName] || 'bg-gray-500';
  };

  const totalStats = useMemo(() => {
    const total = phaseGroups.reduce((acc, group) => {
      acc.amount += group.totalAmount;
      acc.active += group.activeCount;
      acc.completed += group.completedCount;
      return acc;
    }, { amount: 0, active: 0, completed: 0 });
    return total;
  }, [phaseGroups]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1>Phase Progress</h1>
        <p className="text-muted-foreground">
          Projects grouped by phase type
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Phase Types</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{phaseGroups.length}</div>
            <p className="text-xs text-muted-foreground">
              Different phase categories
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Active Phases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalStats.active}</div>
            <p className="text-xs text-muted-foreground">
              Currently in progress
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Completed Phases</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{totalStats.completed}</div>
            <p className="text-xs text-muted-foreground">
              Successfully delivered
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Total Value</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">${totalStats.amount.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              Across all phases
            </p>
          </CardContent>
        </Card>
      </div>

      {phaseGroups.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No phases found
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {phaseGroups.map((group) => (
            <Card key={group.phaseName} className="border-2">
              <CardHeader className="bg-muted/30">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`flex items-center justify-center w-12 h-12 rounded-lg ${getPhaseIcon(group.phaseName)}`}>
                      <Layers className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <CardTitle>{group.phaseName}</CardTitle>
                      <CardDescription>
                        {group.projects.length} project{group.projects.length !== 1 ? 's' : ''} using this phase
                      </CardDescription>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl">${group.totalAmount.toLocaleString()}</div>
                    <div className="flex gap-2 mt-2 text-xs">
                      {group.activeCount > 0 && (
                        <Badge className="bg-blue-500/10 text-blue-700">
                          {group.activeCount} Active
                        </Badge>
                      )}
                      {group.completedCount > 0 && (
                        <Badge className="bg-green-500/10 text-green-700">
                          {group.completedCount} Done
                        </Badge>
                      )}
                      {group.otherCount > 0 && (
                        <Badge variant="outline">
                          {group.otherCount} Other
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="pt-6">
                <div className="space-y-2">
                  {group.projects.map((project, idx) => (
                    <div
                      key={`${project.projectId}-${idx}`}
                      className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span>{project.projectName}</span>
                          <Badge className={getStatusColor(project.status)} variant="outline">
                            {project.status.replace('-', ' ')}
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          {project.developers.join(', ')}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {project.startDate && project.endDate
                            ? `${new Date(project.startDate).toLocaleDateString()} → ${new Date(project.endDate).toLocaleDateString()}`
                            : project.startDate
                            ? `Started: ${new Date(project.startDate).toLocaleDateString()}`
                            : project.estimatedDays
                            ? `Estimated: ${project.estimatedDays} days`
                            : 'Timeline not set'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div>${project.amount.toLocaleString()}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}