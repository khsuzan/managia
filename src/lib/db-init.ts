import { projectsApi, teamMembersApi, monthlyGoalApi } from './api';
import { mockProjects, mockTeamMembers } from './mockData';

/**
 * Initialize the database with mock data if it's empty
 * This function is automatically called on first load
 */
export async function initializeDatabase() {
  try {
    // Check if we have existing data
    const [projects, members] = await Promise.all([
      projectsApi.getAll(),
      teamMembersApi.getAll()
    ]);

    // Only initialize if database is empty
    if (projects.length === 0 && members.length === 0) {
      console.log('Initializing database with mock data...');

      // Create all projects
      for (const project of mockProjects) {
        await projectsApi.create(project);
      }

      // Create all team members
      for (const member of mockTeamMembers) {
        await teamMembersApi.create(member);
      }

      console.log('Database initialized successfully');
      return true;
    }

    console.log('Database already has data, skipping initialization');
    return false;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Clear all data from the database
 * Use with caution!
 */
export async function clearDatabase() {
  try {
    const [projects, members] = await Promise.all([
      projectsApi.getAll(),
      teamMembersApi.getAll()
    ]);

    // Delete all projects
    for (const project of projects) {
      await projectsApi.delete(project.id);
    }

    // Delete all team members
    for (const member of members) {
      await teamMembersApi.delete(member.id);
    }

    console.log('Database cleared successfully');
    return true;
  } catch (error) {
    console.error('Failed to clear database:', error);
    throw error;
  }
}
