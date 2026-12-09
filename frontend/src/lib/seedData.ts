export type ProjectCategory =
  | 'Education'
  | 'Religious'
  | 'Health'
  | 'Community'
  | 'Water'
  | 'Relief'
  | 'Child welfare'
  | 'Other';

export type ProjectStatus = 'open' | 'completed' | 'cancelled';

export type MilestoneStatus = 'Pending' | 'Submitted' | 'Approved' | 'Rejected' | 'Withdrawn';

export interface ExpenseRecord {
  id: string;
  milestoneIndex: number;
  item: string;
  expenseType: 'Materials' | 'Labour' | 'Equipment' | 'Logistics';
  amount: number;
  date: string;
  receiptUrl: string;
  txHash: string;
}

export interface MilestoneItem {
  index: number;
  title: string;
  description: string;
  amount: number;
  status: MilestoneStatus;
  withdrawn: number;
  spent: number;
  approvals: number;
  approvalThreshold: number;
  detailLine: string;
  evidenceHash?: string;
  evidenceFiles?: string[];
}

export interface ProjectSummary {
  id: string;
  ngoId?: string;
  chainProjectId: number;
  title: string;
  description: string;
  category: ProjectCategory;
  state: string;
  lga: string;
  ngoName: string;
  ngoVerified: boolean;
  transparencyScore: number;
  goal: number;
  raised: number;
  withdrawn: number;
  spent: number;
  deadline: string;
  status: ProjectStatus;
  paused: boolean;
  milestones: MilestoneItem[];
  expenses: ExpenseRecord[];
}

export const EXPLORE_CATEGORIES: Array<{ label: string; value: ProjectCategory | 'All' }> = [
  { label: 'All projects', value: 'All' },
  { label: 'Schools', value: 'Education' },
  { label: 'Churches and mosques', value: 'Religious' },
  { label: 'Hospitals', value: 'Health' },
  { label: 'Community', value: 'Community' },
  { label: 'Water', value: 'Water' },
  { label: 'Relief', value: 'Relief' },
  { label: 'Child welfare', value: 'Child welfare' },
  { label: 'Other', value: 'Other' },
];

const daysFromNowIso = (days: number) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const SEED_PROJECTS: ProjectSummary[] = [
  {
    id: '1',
    ngoId: 'n1',
    chainProjectId: 1,
    title: 'Classroom Block, Wukari',
    description:
      'Constructing and furnishing a three-classroom brick block for 180 primary pupils in Wukari, replacing makeshift open-air shelters ahead of the rainy season.',
    category: 'Education',
    state: 'Taraba',
    lga: 'Wukari',
    ngoName: 'Hope Bridge Foundation',
    ngoVerified: true,
    transparencyScore: 96,
    goal: 3000,
    raised: 2650,
    withdrawn: 1000,
    spent: 1000,
    deadline: daysFromNowIso(24),
    status: 'open',
    paused: false,
    milestones: [
      {
        index: 0,
        title: 'Foundation',
        description: 'Site clearing, trench excavation, concrete footing, and damp-proof slab.',
        amount: 1000,
        status: 'Withdrawn',
        withdrawn: 1000,
        spent: 1000,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Withdrawn and fully documented with 3 supplier receipts.',
      },
      {
        index: 1,
        title: 'Walls and roof',
        description: 'Sandcrete block laying, lintel casting, timber trusses, and zinc roofing.',
        amount: 1200,
        status: 'Submitted',
        withdrawn: 0,
        spent: 0,
        approvals: 1,
        approvalThreshold: 2,
        detailLine: '1 of 2 reviewers have approved the submitted site photos.',
        evidenceHash: '0x38532744127899dbde3269ae777c94dc6db07ec5cc0a8cf374eb77ace5528432',
        evidenceFiles: ['classroom-milestone-proof.txt'],
      },
      {
        index: 2,
        title: 'Furniture',
        description: '45 dual wooden desks, teacher tables, and chalkboards.',
        amount: 800,
        status: 'Pending',
        withdrawn: 0,
        spent: 0,
        approvals: 0,
        approvalThreshold: 2,
        detailLine: 'Waiting for milestone 2 to be completed and documented.',
      },
    ],
    expenses: [
      {
        id: 'exp-1-1',
        milestoneIndex: 0,
        item: '42 bags of Dangote cement & sharp sand delivery',
        expenseType: 'Materials',
        amount: 540,
        date: '2026-11-04T10:00:00Z',
        receiptUrl: '#receipt-exp-1-1',
        txHash: '0x4b91e2a7c8d30112a87b6543210fedcba9876543210fedcba9876543210a11b2',
      },
      {
        id: 'exp-1-2',
        milestoneIndex: 0,
        item: 'Foundation masonry team & site supervisor (10 days)',
        expenseType: 'Labour',
        amount: 340,
        date: '2026-11-11T15:30:00Z',
        receiptUrl: '#receipt-exp-1-2',
        txHash: '0x9d12c4e8f7a60543210987654321fedcba0123456789abcdef0123456789c33d',
      },
      {
        id: 'exp-1-3',
        milestoneIndex: 0,
        item: 'Tipper haulage & site water bowser',
        expenseType: 'Logistics',
        amount: 120,
        date: '2026-11-13T12:15:00Z',
        receiptUrl: '#receipt-exp-1-3',
        txHash: '0x7a05f3c1e9b2876543210987654321fedcba0123456789abcdef0123456789e4',
      },
    ],
  },
  {
    id: '2',
    chainProjectId: 2,
    title: 'Church Borehole',
    description:
      'Drilling a solar-powered community borehole on the church compound to provide safe drinking water for 450 nearby households.',
    category: 'Religious',
    state: 'Plateau',
    lga: 'Barkin Ladi',
    ngoName: 'Living Water Mission',
    ngoVerified: true,
    transparencyScore: 92,
    goal: 1500,
    raised: 1500,
    withdrawn: 800,
    spent: 550,
    deadline: daysFromNowIso(18),
    status: 'open',
    paused: false,
    milestones: [
      {
        index: 0,
        title: 'Drilling',
        description: 'Hydrogeological survey, 65 m borehole drilling, and PVC casing.',
        amount: 800,
        status: 'Withdrawn',
        withdrawn: 800,
        spent: 550,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Withdrawn; 250 USDC still needs spending receipts before milestone 2.',
      },
      {
        index: 1,
        title: 'Pump and tank',
        description: 'Submersible solar pump, 5,000 L overhead tank, and tap stand.',
        amount: 700,
        status: 'Approved',
        withdrawn: 0,
        spent: 0,
        approvals: 2,
        approvalThreshold: 2,
        detailLine:
          'Approved by 2 of 2 reviewers; blocked until drilling spending is fully documented.',
      },
    ],
    expenses: [
      {
        id: 'exp-2-1',
        milestoneIndex: 0,
        item: 'Geophysical survey & borehole rig mobilization',
        expenseType: 'Equipment',
        amount: 380,
        date: '2026-11-09T09:00:00Z',
        receiptUrl: '#receipt-exp-2-1',
        txHash: '0x2c44a1f9d3b876543210987654321fedcba0123456789abcdef012345678911a',
      },
      {
        id: 'exp-2-2',
        milestoneIndex: 0,
        item: '6-inch heavy-duty PVC casing pipes',
        expenseType: 'Materials',
        amount: 170,
        date: '2026-11-14T14:20:00Z',
        receiptUrl: '#receipt-exp-2-2',
        txHash: '0x5e88b2c4d9f10293847561029384756102938475610293847561029384756102',
      },
    ],
  },
  {
    id: '3',
    chainProjectId: 3,
    title: 'Clinic Equipment, Jos',
    description:
      'Equipping a primary maternity and outpatient clinic in Jos South with hospital beds, diagnostic lab kits, and staff training.',
    category: 'Health',
    state: 'Plateau',
    lga: 'Jos South',
    ngoName: 'Care Plateau',
    ngoVerified: true,
    transparencyScore: 95,
    goal: 4000,
    raised: 2800,
    withdrawn: 1500,
    spent: 1500,
    deadline: daysFromNowIso(31),
    status: 'open',
    paused: false,
    milestones: [
      {
        index: 0,
        title: 'Beds',
        description: '12 maternity and recovery ward beds with waterproof mattresses.',
        amount: 1500,
        status: 'Withdrawn',
        withdrawn: 1500,
        spent: 1500,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Withdrawn and fully documented with medical supplier invoices.',
      },
      {
        index: 1,
        title: 'Lab kit',
        description: 'Centrifuge, malaria rapid test stock, and haemoglobin analyser.',
        amount: 1500,
        status: 'Approved',
        withdrawn: 0,
        spent: 0,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Approved by 2 of 2 reviewers — ready for NGO withdrawal.',
      },
      {
        index: 2,
        title: 'Training',
        description: 'Three-day midwife & lab technician refresher workshop.',
        amount: 1000,
        status: 'Pending',
        withdrawn: 0,
        spent: 0,
        approvals: 0,
        approvalThreshold: 2,
        detailLine: 'Opens after lab kit milestone is withdrawn and documented.',
      },
    ],
    expenses: [
      {
        id: 'exp-3-1',
        milestoneIndex: 0,
        item: '12 steel ward beds with IV poles and mattresses',
        expenseType: 'Equipment',
        amount: 1380,
        date: '2026-11-06T11:45:00Z',
        receiptUrl: '#receipt-exp-3-1',
        txHash: '0x6a19d3e5f7c20192837465019283746501928374650192837465019283746501',
      },
      {
        id: 'exp-3-2',
        milestoneIndex: 0,
        item: 'Delivery & ward assembly',
        expenseType: 'Logistics',
        amount: 120,
        date: '2026-11-08T16:10:00Z',
        receiptUrl: '#receipt-exp-3-2',
        txHash: '0x3f72a8c1b4d90817263549081726354908172635490817263549081726354908',
      },
    ],
  },
  {
    id: '4',
    chainProjectId: 4,
    title: 'Community Hall Roof',
    description:
      'Replacing storm-damaged roofing sheets and rafters on the central town hall used for youth skills workshops and town meetings.',
    category: 'Community',
    state: 'Taraba',
    lga: 'Jalingo',
    ngoName: 'Unity Youth Network',
    ngoVerified: true,
    transparencyScore: 98,
    goal: 2000,
    raised: 2000,
    withdrawn: 2000,
    spent: 2000,
    deadline: daysFromNowIso(12),
    status: 'completed',
    paused: false,
    milestones: [
      {
        index: 0,
        title: 'Materials',
        description: 'Long-span aluminium roofing sheets, hardwood purlins, and fasteners.',
        amount: 1200,
        status: 'Withdrawn',
        withdrawn: 1200,
        spent: 1200,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Withdrawn and fully documented.',
      },
      {
        index: 1,
        title: 'Labour',
        description: 'Roofing carpenters, fascia finishing, and rainwater guttering.',
        amount: 800,
        status: 'Withdrawn',
        withdrawn: 800,
        spent: 800,
        approvals: 2,
        approvalThreshold: 2,
        detailLine: 'Withdrawn and fully documented.',
      },
    ],
    expenses: [
      {
        id: 'exp-4-1',
        milestoneIndex: 0,
        item: 'Long-span aluminium sheets & treated hardwood timber',
        expenseType: 'Materials',
        amount: 1200,
        date: '2026-10-22T10:30:00Z',
        receiptUrl: '#receipt-exp-4-1',
        txHash: '0x1b23c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d6e7f8091',
      },
      {
        id: 'exp-4-2',
        milestoneIndex: 1,
        item: 'Carpentry & roofing installation crew (8 days)',
        expenseType: 'Labour',
        amount: 800,
        date: '2026-11-02T17:00:00Z',
        receiptUrl: '#receipt-exp-4-2',
        txHash: '0x8c76d5e4f3a29102938475610293847561029384756102938475610293847561',
      },
    ],
  },
  {
    id: '5',
    chainProjectId: 5,
    title: 'Hand Pumps, Takum',
    description:
      'Rehabilitating three broken village hand pumps and testing water quality for rural farming communities in Takum.',
    category: 'Water',
    state: 'Taraba',
    lga: 'Takum',
    ngoName: 'Clean Taraba',
    ngoVerified: true,
    transparencyScore: 90,
    goal: 1800,
    raised: 900,
    withdrawn: 0,
    spent: 0,
    deadline: daysFromNowIso(27),
    status: 'open',
    paused: false,
    milestones: [
      {
        index: 0,
        title: 'Survey',
        description: 'Pump diagnostics, spare parts audit, and baseline water quality testing.',
        amount: 300,
        status: 'Pending',
        withdrawn: 0,
        spent: 0,
        approvals: 0,
        approvalThreshold: 2,
        detailLine: 'Awaiting field survey photos from Clean Taraba.',
      },
      {
        index: 1,
        title: 'Installation',
        description: 'Cylinder replacement, concrete apron repair, and community maintenance kit.',
        amount: 1500,
        status: 'Pending',
        withdrawn: 0,
        spent: 0,
        approvals: 0,
        approvalThreshold: 2,
        detailLine: 'Opens after Survey milestone is withdrawn and documented.',
      },
    ],
    expenses: [],
  },
];
