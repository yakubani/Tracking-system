import { formatUsdc as usdc } from './format';

export type MStatus = 'pending' | 'submitted' | 'approved' | 'rejected' | 'withdrawn';
export interface Milestone {
  index: number;
  title: string;
  budget: number;
  withdrawn: number;
  spent: number;
  status: MStatus;
  reviews: number;
}
export interface Project {
  id: string;
  title: string;
  category: string;
  status: 'open' | 'completed' | 'cancelled';
  goal: number;
  raised: number;
  milestones: Milestone[];
}
export const REQUIRED_REVIEWS = 2;

export const projects: Project[] = [
  {
    id: '1',
    title: 'Classroom Block, Wukari',
    category: 'Education',
    status: 'open',
    goal: 3000,
    raised: 2400,
    milestones: [
      {
        index: 0,
        title: 'Foundation',
        budget: 1000,
        withdrawn: 1000,
        spent: 820,
        status: 'withdrawn',
        reviews: 2,
      },
      {
        index: 1,
        title: 'Walls and roof',
        budget: 1200,
        withdrawn: 0,
        spent: 0,
        status: 'approved',
        reviews: 2,
      },
      {
        index: 2,
        title: 'Furniture',
        budget: 800,
        withdrawn: 0,
        spent: 0,
        status: 'pending',
        reviews: 0,
      },
    ],
  },
  {
    id: '2',
    title: 'Library Books, Jalingo',
    category: 'Education',
    status: 'open',
    goal: 1500,
    raised: 600,
    milestones: [
      {
        index: 0,
        title: 'Book purchase',
        budget: 900,
        withdrawn: 0,
        spent: 0,
        status: 'submitted',
        reviews: 1,
      },
      {
        index: 1,
        title: 'Shelves',
        budget: 600,
        withdrawn: 0,
        spent: 0,
        status: 'pending',
        reviews: 0,
      },
    ],
  },
];

export function blockReason(p: Project, i: number): string | null {
  const m = p.milestones[i];
  if (m.status !== 'approved') return 'This milestone is not approved yet.';
  const prev = p.milestones[i - 1];
  if (prev) {
    if (prev.status !== 'withdrawn') return `Finish and withdraw ${prev.title} first.`;
    const gap = prev.withdrawn - prev.spent;
    if (gap > 0)
      return `Record spending for ${prev.title} first. ${usdc(gap)} is still undocumented.`;
  }
  const available = p.raised - p.milestones.reduce((a, x) => a + x.withdrawn, 0);
  return available > 0 ? null : 'No funds are available yet.';
}

export interface Gift {
  projectId: string;
  title: string;
  amount: number;
  sponsored?: string;
  budget: number;
  withdrawn: number;
  spent: number;
  state: 'review' | 'ok' | 'refund' | 'reported';
  refund?: number;
}
export const gifts: Gift[] = [
  {
    projectId: '1',
    title: 'Classroom Block, Wukari',
    amount: 100,
    sponsored: 'Walls and roof',
    budget: 3000,
    withdrawn: 1000,
    spent: 820,
    state: 'review',
  },
  {
    projectId: '3',
    title: 'Church Borehole',
    amount: 50,
    budget: 1500,
    withdrawn: 800,
    spent: 600,
    state: 'ok',
  },
  {
    projectId: '4',
    title: 'Clinic Equipment, Jos',
    amount: 30,
    budget: 4000,
    withdrawn: 1500,
    spent: 200,
    state: 'reported',
  },
  {
    projectId: '5',
    title: 'Hand Pumps, Takum',
    amount: 20,
    budget: 1800,
    withdrawn: 0,
    spent: 0,
    state: 'refund',
    refund: 20,
  },
];
export const updates = [
  'Roof beams delivered (Classroom Block, today)',
  '1,000 USDC withdrawn for the foundation (Classroom Block, 4 Oct)',
  'New receipt: pump parts, 22 USDC (Church Borehole, 2 Oct)',
];

export const ngoQueue = [
  {
    id: 'n1',
    name: 'Hope Bridge Foundation',
    cac: 'RC 1048822',
    state: 'Taraba',
    docs: 3,
    total: 3,
  },
  { id: 'n2', name: 'Unity Youth Network', cac: 'RC 1190347', state: 'Taraba', docs: 2, total: 3 },
];
export const reviewQueue = [
  {
    id: 'r1',
    project: 'Classroom Block, Wukari',
    milestone: 'Walls and roof',
    ngo: 'Hope Bridge Foundation',
    approvals: 1,
    hashMatches: true,
  },
];
export const reports = [
  { id: 'p1', project: 'Clinic Equipment, Jos', reason: 'Receipts look copied', date: '6 Oct' },
  { id: 'p2', project: 'Hand Pumps, Takum', reason: 'No updates for 30 days', date: '5 Oct' },
];
export const auditLog = [
  { when: '6 Oct 11:20', action: 'Approved milestone 1, Classroom Block', link: '#' },
  { when: '5 Oct 16:02', action: 'Verified Hope Bridge Foundation', link: '#' },
];
