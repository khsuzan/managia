import { Project, TeamMember, MonthlyGoal } from '../types';
import { projectId, publicAnonKey } from '../utils/supabase/info';

const API_BASE = `https://${projectId}.supabase.co/functions/v1/make-server-18db365e`;

const headers = {
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${publicAnonKey}`
};

// Projects API
export const projectsApi = {
  async getAll(): Promise<Project[]> {
    try {
      const response = await fetch(`${API_BASE}/projects`, { headers });
      if (!response.ok) throw new Error('Failed to fetch projects');
      const data = await response.json();
      return data.projects || [];
    } catch (error) {
      console.error('Error fetching projects:', error);
      return [];
    }
  },

  async getById(id: string): Promise<Project | null> {
    try {
      const response = await fetch(`${API_BASE}/projects/${id}`, { headers });
      if (!response.ok) return null;
      const data = await response.json();
      return data.project;
    } catch (error) {
      console.error('Error fetching project:', error);
      return null;
    }
  },

  async create(project: Project): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ project })
      });
      if (!response.ok) throw new Error('Failed to create project');
      return true;
    } catch (error) {
      console.error('Error creating project:', error);
      return false;
    }
  },

  async update(project: Project): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/projects/${project.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ project })
      });
      if (!response.ok) throw new Error('Failed to update project');
      return true;
    } catch (error) {
      console.error('Error updating project:', error);
      return false;
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/projects/${id}`, {
        method: 'DELETE',
        headers
      });
      if (!response.ok) throw new Error('Failed to delete project');
      return true;
    } catch (error) {
      console.error('Error deleting project:', error);
      return false;
    }
  }
};

// Team Members API
export const teamMembersApi = {
  async getAll(): Promise<TeamMember[]> {
    try {
      const response = await fetch(`${API_BASE}/team-members`, { headers });
      if (!response.ok) throw new Error('Failed to fetch team members');
      const data = await response.json();
      return data.members || [];
    } catch (error) {
      console.error('Error fetching team members:', error);
      return [];
    }
  },

  async create(member: TeamMember): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/team-members`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ member })
      });
      if (!response.ok) throw new Error('Failed to create team member');
      return true;
    } catch (error) {
      console.error('Error creating team member:', error);
      return false;
    }
  },

  async update(member: TeamMember): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/team-members/${member.id}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ member })
      });
      if (!response.ok) throw new Error('Failed to update team member');
      return true;
    } catch (error) {
      console.error('Error updating team member:', error);
      return false;
    }
  },

  async delete(id: string): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/team-members/${id}`, {
        method: 'DELETE',
        headers
      });
      if (!response.ok) throw new Error('Failed to delete team member');
      return true;
    } catch (error) {
      console.error('Error deleting team member:', error);
      return false;
    }
  }
};

// Monthly Goal API
export const monthlyGoalApi = {
  async get(): Promise<MonthlyGoal> {
    try {
      const response = await fetch(`${API_BASE}/monthly-goal`, { headers });
      if (!response.ok) throw new Error('Failed to fetch monthly goal');
      const data = await response.json();
      return data.goal || { targetAmount: 20000 };
    } catch (error) {
      console.error('Error fetching monthly goal:', error);
      return { targetAmount: 20000 };
    }
  },

  async update(goal: MonthlyGoal): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/monthly-goal`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ goal })
      });
      if (!response.ok) throw new Error('Failed to update monthly goal');
      return true;
    } catch (error) {
      console.error('Error updating monthly goal:', error);
      return false;
    }
  }
};
