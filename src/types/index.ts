export type DeveloperStatus = 'regular' | 'guest';

export interface TeamMember {
  id: string;
  name: string;
  fullName: string;
  email: string;
  mobile: string;
  status: DeveloperStatus;
  pcPassword?: string;
  designation?: string;
  joiningDate?: string;
  weekendDays?: string[]; // ['Friday', 'Saturday', 'Sunday']
  lunchTimeHours?: string; // e.g., "1-2 PM"
}

export interface SubTask {
  id: string;
  name: string;
  assignedDeveloperId: string;
  amount: number;
}

export interface Phase {
  id: string;
  name: string;
  basePrice: number;
  startDate?: string;
  endDate?: string;
  estimatedDays?: number;
  subTasks: SubTask[];
  status: 'not-started' | 'in-progress' | 'completed' | 'offer-sent' | 'paused';
}

export interface Project {
  id: string;
  name: string;
  phases: Phase[];
  videoMeetingLink?: string;
  quotationLink?: string;
  remarks?: string;
  createdDate: string;
  status: 'active' | 'completed' | 'paused' | 'cancelled';
}

export type PageView = 'dashboard' | 'projects' | 'team-members' | 'developer-overview' | 'phase-progress';

export interface MonthlyGoal {
  targetAmount: number;
}