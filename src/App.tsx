import { useState, useEffect } from 'react';
import { SidebarProvider, SidebarTrigger } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import { DashboardPage } from './components/DashboardPage';
import { ProjectsPage } from './components/ProjectsPage';
import { TeamMembersPage } from './components/TeamMembersPage';
import { DeveloperOverviewPage } from './components/DeveloperOverviewPage';
import { PhaseProgressPage } from './components/PhaseProgressPage';
import { PageView, Project, TeamMember, MonthlyGoal } from './types';
import { mockProjects, mockTeamMembers } from './lib/mockData';
import { projectsApi, teamMembersApi, monthlyGoalApi } from './lib/api';
import { Toaster } from './components/ui/sonner';
import { toast } from 'sonner@2.0.3';

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageView>('dashboard');
  const [projects, setProjects] = useState<Project[]>([]);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [monthlyGoal, setMonthlyGoal] = useState<MonthlyGoal>({ targetAmount: 20000 });
  const [isLoading, setIsLoading] = useState(true);

  // Load data from database on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      try {
        const [projectsData, membersData, goalData] = await Promise.all([
          projectsApi.getAll(),
          teamMembersApi.getAll(),
          monthlyGoalApi.get()
        ]);

        // If no data exists, initialize with mock data
        if (projectsData.length === 0) {
          for (const project of mockProjects) {
            await projectsApi.create(project);
          }
          setProjects(mockProjects);
        } else {
          setProjects(projectsData);
        }

        if (membersData.length === 0) {
          for (const member of mockTeamMembers) {
            await teamMembersApi.create(member);
          }
          setTeamMembers(mockTeamMembers);
        } else {
          setTeamMembers(membersData);
        }

        setMonthlyGoal(goalData);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load data from database');
        // Fallback to mock data
        setProjects(mockProjects);
        setTeamMembers(mockTeamMembers);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleAddProject = async (project: Project) => {
    const success = await projectsApi.create(project);
    if (success) {
      setProjects([...projects, project]);
      toast.success('Project created successfully');
    } else {
      toast.error('Failed to create project');
    }
  };

  const handleUpdateProject = async (updatedProject: Project) => {
    const success = await projectsApi.update(updatedProject);
    if (success) {
      setProjects(projects.map(p => p.id === updatedProject.id ? updatedProject : p));
      toast.success('Project updated successfully');
    } else {
      toast.error('Failed to update project');
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    const success = await projectsApi.delete(projectId);
    if (success) {
      setProjects(projects.filter(p => p.id !== projectId));
      toast.success('Project deleted successfully');
    } else {
      toast.error('Failed to delete project');
    }
  };

  const handleAddMember = async (member: TeamMember) => {
    const success = await teamMembersApi.create(member);
    if (success) {
      setTeamMembers([...teamMembers, member]);
      toast.success('Team member added successfully');
    } else {
      toast.error('Failed to add team member');
    }
  };

  const handleUpdateMember = async (updatedMember: TeamMember) => {
    const success = await teamMembersApi.update(updatedMember);
    if (success) {
      setTeamMembers(teamMembers.map(m => m.id === updatedMember.id ? updatedMember : m));
      toast.success('Team member updated successfully');
    } else {
      toast.error('Failed to update team member');
    }
  };

  const handleDeleteMember = async (memberId: string) => {
    const success = await teamMembersApi.delete(memberId);
    if (success) {
      setTeamMembers(teamMembers.filter(m => m.id !== memberId));
      toast.success('Team member deleted successfully');
    } else {
      toast.error('Failed to delete team member');
    }
  };

  const handleUpdateGoal = async (goal: MonthlyGoal) => {
    const success = await monthlyGoalApi.update(goal);
    if (success) {
      setMonthlyGoal(goal);
      toast.success('Monthly goal updated successfully');
    } else {
      toast.error('Failed to update monthly goal');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <SidebarProvider>
      <div className="flex w-full h-screen">
        <AppSidebar currentPage={currentPage} onNavigate={setCurrentPage} />
        <main className="flex-1 overflow-auto">
          <div className="sticky top-0 z-10 bg-background border-b px-4 py-3">
            <SidebarTrigger />
          </div>
          
          {currentPage === 'dashboard' && (
            <DashboardPage
              projects={projects}
              teamMembers={teamMembers}
              monthlyGoal={monthlyGoal}
              onUpdateGoal={handleUpdateGoal}
              onUpdateProject={handleUpdateProject}
            />
          )}
          
          {currentPage === 'projects' && (
            <ProjectsPage
              projects={projects}
              teamMembers={teamMembers}
              onAddProject={handleAddProject}
              onUpdateProject={handleUpdateProject}
              onDeleteProject={handleDeleteProject}
            />
          )}
          
          {currentPage === 'team-members' && (
            <TeamMembersPage
              teamMembers={teamMembers}
              onAddMember={handleAddMember}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
            />
          )}
          
          {currentPage === 'developer-overview' && (
            <DeveloperOverviewPage
              projects={projects}
              teamMembers={teamMembers}
            />
          )}
          
          {currentPage === 'phase-progress' && (
            <PhaseProgressPage
              projects={projects}
              teamMembers={teamMembers}
            />
          )}
        </main>
      </div>
      <Toaster />
    </SidebarProvider>
  );
}