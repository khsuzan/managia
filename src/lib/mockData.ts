import { TeamMember, Project, Phase } from '../types';

export const mockTeamMembers: TeamMember[] = [
  {
    id: '18834',
    name: 'John D.',
    fullName: 'John Doe',
    email: 'john.doe@company.com',
    mobile: '+1-555-0101',
    status: 'regular',
    pcPassword: 'jdoe2025',
    designation: 'Senior Full Stack Developer',
    joiningDate: '2023-01-15',
    weekendDays: ['Friday', 'Saturday'],
    lunchTimeHours: '1-2 PM'
  },
  {
    id: '18835',
    name: 'Sarah M.',
    fullName: 'Sarah Martinez',
    email: 'sarah.m@company.com',
    mobile: '+1-555-0102',
    status: 'regular',
    pcPassword: 'smartinez123',
    designation: 'UI/UX Designer',
    joiningDate: '2023-03-20',
    weekendDays: ['Friday', 'Saturday'],
    lunchTimeHours: '12-1 PM'
  },
  {
    id: '18836',
    name: 'Mike C.',
    fullName: 'Michael Chen',
    email: 'mike.chen@company.com',
    mobile: '+1-555-0103',
    status: 'regular',
    pcPassword: 'mchen456',
    designation: 'Frontend Developer',
    joiningDate: '2022-11-10',
    weekendDays: ['Saturday', 'Sunday'],
    lunchTimeHours: '1:30-2:30 PM'
  },
  {
    id: '18837',
    name: 'Lisa P.',
    fullName: 'Lisa Patel',
    email: 'lisa.p@company.com',
    mobile: '+1-555-0106',
    status: 'regular',
    pcPassword: 'lpatel789',
    designation: 'DevOps Engineer',
    joiningDate: '2024-02-01',
    weekendDays: ['Friday', 'Saturday'],
    lunchTimeHours: '12:30-1:30 PM'
  },
  {
    id: '19001',
    name: 'Emma W.',
    fullName: 'Emma Wilson',
    email: 'emma.w@company.com',
    mobile: '+1-555-0104',
    status: 'guest',
    designation: 'Mobile App Developer'
  },
  {
    id: '19002',
    name: 'David L.',
    fullName: 'David Lee',
    email: 'david.lee@freelance.com',
    mobile: '+1-555-0105',
    status: 'guest',
    designation: 'Freelance Frontend Developer'
  }
];

export const mockProjects: Project[] = [
  {
    id: 'proj-001',
    name: 'E-Commerce Platform',
    createdDate: '2025-08-15',
    status: 'active',
    videoMeetingLink: 'https://meet.google.com/abc-defg-hij',
    quotationLink: 'https://docs.google.com/document/d/sample1',
    remarks: 'High priority client. Requires weekly updates.',
    phases: [
      {
        id: 'phase-001',
        name: 'R&D',
        basePrice: 5000,
        startDate: '2025-08-20',
        endDate: '2025-09-05',
        status: 'completed',
        subTasks: [
          { id: 'st-001', name: 'Research', assignedDeveloperId: '18834', amount: 5000 }
        ]
      },
      {
        id: 'phase-002',
        name: 'UI/UX',
        basePrice: 8000,
        startDate: '2025-09-06',
        endDate: '2025-10-01',
        status: 'completed',
        subTasks: [
          { id: 'st-002', name: 'Design', assignedDeveloperId: '18835', amount: 8000 }
        ]
      },
      {
        id: 'phase-003',
        name: 'Frontend',
        basePrice: 15000,
        startDate: '2025-10-02',
        status: 'in-progress',
        subTasks: [
          { id: 'st-003', name: 'Web Application', assignedDeveloperId: '18836', amount: 8000 },
          { id: 'st-004', name: 'Mobile App', assignedDeveloperId: '19001', amount: 5000 },
          { id: 'st-005', name: 'Admin Dashboard', assignedDeveloperId: '19002', amount: 2000 }
        ]
      },
      {
        id: 'phase-004',
        name: 'Backend',
        basePrice: 12000,
        estimatedDays: 30,
        status: 'offer-sent',
        subTasks: [
          { id: 'st-006', name: 'Backend Development', assignedDeveloperId: '18834', amount: 12000 }
        ]
      },
      {
        id: 'phase-005',
        name: 'Deploy',
        basePrice: 3000,
        estimatedDays: 5,
        status: 'not-started',
        subTasks: [
          { id: 'st-007', name: 'Deployment', assignedDeveloperId: '18837', amount: 3000 }
        ]
      }
    ]
  },
  {
    id: 'proj-002',
    name: 'Healthcare Management System',
    createdDate: '2025-09-01',
    status: 'active',
    videoMeetingLink: 'https://zoom.us/j/1234567890',
    quotationLink: 'https://docs.google.com/document/d/sample2',
    remarks: 'HIPAA compliance required. Security audit needed.',
    phases: [
      {
        id: 'phase-006',
        name: 'R&D',
        basePrice: 6000,
        startDate: '2025-09-05',
        endDate: '2025-09-20',
        status: 'completed',
        subTasks: [
          { id: 'st-008', name: 'Research', assignedDeveloperId: '18835', amount: 6000 }
        ]
      },
      {
        id: 'phase-007',
        name: 'UI/UX',
        basePrice: 10000,
        startDate: '2025-09-21',
        status: 'in-progress',
        subTasks: [
          { id: 'st-009', name: 'Design', assignedDeveloperId: '18835', amount: 10000 }
        ]
      },
      {
        id: 'phase-008',
        name: 'Backend + AI Combined',
        basePrice: 25000,
        estimatedDays: 45,
        status: 'not-started',
        subTasks: [
          { id: 'st-010', name: 'Backend Development', assignedDeveloperId: '18834', amount: 15000 },
          { id: 'st-011', name: 'AI Integration', assignedDeveloperId: '18836', amount: 10000 }
        ]
      },
      {
        id: 'phase-009',
        name: 'Frontend',
        basePrice: 18000,
        estimatedDays: 40,
        status: 'offer-sent',
        subTasks: [
          { id: 'st-012', name: 'Web Application', assignedDeveloperId: '18837', amount: 10000 },
          { id: 'st-013', name: 'Admin Dashboard', assignedDeveloperId: '19001', amount: 8000 }
        ]
      }
    ]
  },
  {
    id: 'proj-003',
    name: 'Real Estate Portal',
    createdDate: '2025-09-20',
    status: 'active',
    remarks: 'New client. Need to schedule kickoff meeting.',
    phases: [
      {
        id: 'phase-010',
        name: 'UI/UX',
        basePrice: 7000,
        startDate: '2025-09-25',
        status: 'in-progress',
        subTasks: [
          { id: 'st-014', name: 'Design', assignedDeveloperId: '18835', amount: 7000 }
        ]
      },
      {
        id: 'phase-011',
        name: 'Frontend',
        basePrice: 20000,
        estimatedDays: 50,
        status: 'not-started',
        subTasks: [
          { id: 'st-015', name: 'Web Development', assignedDeveloperId: '18836', amount: 12000 },
          { id: 'st-016', name: 'Mobile App', assignedDeveloperId: '19002', amount: 8000 }
        ]
      },
      {
        id: 'phase-012',
        name: 'Backend',
        basePrice: 15000,
        estimatedDays: 35,
        status: 'not-started',
        subTasks: [
          { id: 'st-017', name: 'Backend Development', assignedDeveloperId: '18834', amount: 15000 }
        ]
      }
    ]
  },
  {
    id: 'proj-004',
    name: 'Social Media Analytics Tool',
    createdDate: '2025-07-10',
    status: 'paused',
    remarks: 'Client requested to pause. Waiting for budget approval.',
    quotationLink: 'https://docs.google.com/document/d/sample3',
    phases: [
      {
        id: 'phase-013',
        name: 'R&D',
        basePrice: 4000,
        startDate: '2025-07-15',
        endDate: '2025-07-30',
        status: 'completed',
        subTasks: [
          { id: 'st-018', name: 'Research', assignedDeveloperId: '18836', amount: 4000 }
        ]
      },
      {
        id: 'phase-014',
        name: 'UI/UX',
        basePrice: 6000,
        startDate: '2025-08-01',
        endDate: '2025-08-20',
        status: 'completed',
        subTasks: [
          { id: 'st-019', name: 'Design', assignedDeveloperId: '18835', amount: 6000 }
        ]
      },
      {
        id: 'phase-015',
        name: 'Frontend',
        basePrice: 12000,
        estimatedDays: 35,
        status: 'paused',
        subTasks: [
          { id: 'st-020', name: 'Web Application', assignedDeveloperId: '18836', amount: 8000 },
          { id: 'st-021', name: 'Mobile App', assignedDeveloperId: '19001', amount: 4000 }
        ]
      }
    ]
  },
  {
    id: 'proj-005',
    name: 'Inventory Management System',
    createdDate: '2025-06-01',
    status: 'completed',
    videoMeetingLink: 'https://meet.google.com/xyz-abcd-efg',
    quotationLink: 'https://docs.google.com/document/d/sample4',
    remarks: 'Successfully delivered. Client very satisfied.',
    phases: [
      {
        id: 'phase-016',
        name: 'R&D',
        basePrice: 3000,
        startDate: '2025-06-05',
        endDate: '2025-06-15',
        status: 'completed',
        subTasks: [
          { id: 'st-022', name: 'Research', assignedDeveloperId: '18834', amount: 3000 }
        ]
      },
      {
        id: 'phase-017',
        name: 'UI/UX',
        basePrice: 5000,
        startDate: '2025-06-16',
        endDate: '2025-06-30',
        status: 'completed',
        subTasks: [
          { id: 'st-023', name: 'Design', assignedDeveloperId: '18835', amount: 5000 }
        ]
      },
      {
        id: 'phase-018',
        name: 'Frontend',
        basePrice: 10000,
        startDate: '2025-07-01',
        endDate: '2025-08-05',
        status: 'completed',
        subTasks: [
          { id: 'st-024', name: 'Web Application', assignedDeveloperId: '18836', amount: 10000 }
        ]
      },
      {
        id: 'phase-019',
        name: 'Backend',
        basePrice: 9000,
        startDate: '2025-08-06',
        endDate: '2025-09-10',
        status: 'completed',
        subTasks: [
          { id: 'st-025', name: 'Backend Development', assignedDeveloperId: '18834', amount: 9000 }
        ]
      },
      {
        id: 'phase-020',
        name: 'Deploy',
        basePrice: 2000,
        startDate: '2025-09-11',
        endDate: '2025-09-15',
        status: 'completed',
        subTasks: [
          { id: 'st-026', name: 'Deployment', assignedDeveloperId: '18837', amount: 2000 }
        ]
      }
    ]
  },
  {
    id: 'proj-006',
    name: 'Mobile Banking App',
    createdDate: '2025-05-15',
    status: 'cancelled',
    remarks: 'Project cancelled by client after R&D phase. Payment received for completed work.',
    quotationLink: 'https://docs.google.com/document/d/sample5',
    phases: [
      {
        id: 'phase-021',
        name: 'R&D',
        basePrice: 8000,
        startDate: '2025-05-20',
        endDate: '2025-06-10',
        status: 'completed',
        subTasks: [
          { id: 'st-027', name: 'Research', assignedDeveloperId: '18834', amount: 5000 },
          { id: 'st-028', name: 'Feasibility Study', assignedDeveloperId: '18836', amount: 3000 }
        ]
      },
      {
        id: 'phase-022',
        name: 'UI/UX',
        basePrice: 12000,
        estimatedDays: 30,
        status: 'not-started',
        subTasks: [
          { id: 'st-029', name: 'Design', assignedDeveloperId: '18835', amount: 12000 }
        ]
      }
    ]
  },
  {
    id: 'proj-007',
    name: 'Restaurant Booking Platform',
    createdDate: '2025-09-15',
    status: 'active',
    videoMeetingLink: 'https://zoom.us/j/9876543210',
    quotationLink: 'https://docs.google.com/document/d/sample6',
    remarks: 'Fast-track project. Tight deadline.',
    phases: [
      {
        id: 'phase-023',
        name: 'R&D',
        basePrice: 3500,
        startDate: '2025-09-18',
        endDate: '2025-09-28',
        status: 'completed',
        subTasks: [
          { id: 'st-030', name: 'Research', assignedDeveloperId: '18837', amount: 3500 }
        ]
      },
      {
        id: 'phase-024',
        name: 'UI/UX',
        basePrice: 7500,
        estimatedDays: 25,
        status: 'offer-sent',
        subTasks: [
          { id: 'st-031', name: 'Design', assignedDeveloperId: '18835', amount: 7500 }
        ]
      },
      {
        id: 'phase-025',
        name: 'Frontend',
        basePrice: 16000,
        estimatedDays: 40,
        status: 'not-started',
        subTasks: [
          { id: 'st-032', name: 'Web Application', assignedDeveloperId: '18836', amount: 10000 },
          { id: 'st-033', name: 'Mobile App', assignedDeveloperId: '19002', amount: 6000 }
        ]
      }
    ]
  }
];
