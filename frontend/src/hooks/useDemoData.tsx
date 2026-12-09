import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { formatUsdc } from '../lib/format';
import { NIGERIAN_LGAS_BY_STATE } from '../lib/nigeriaLgas';
import { SEED_PROJECTS, type ProjectCategory, type ProjectSummary } from '../lib/seedData';

export interface DemoDonation {
  id: string;
  projectId: string;
  amount: number;
  sponsoredMilestone?: number;
  anonymous: boolean;
  refunded: boolean;
  reported: boolean;
  createdAt: string;
  txHash: string;
}

export interface DemoNgo {
  id: string;
  name: string;
  contactName: string;
  email: string;
  phone: string;
  cac: string;
  state: string;
  lga: string;
  address: string;
  documents: string[];
  status: 'invited' | 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  temporaryPassword?: string;
  password?: string;
}

export interface NewDemoNgo {
  name: string;
  contactName: string;
  email: string;
  phone: string;
  cac: string;
  state: string;
  lga: string;
  address: string;
}

export interface DemoNgoApplication extends NewDemoNgo {
  id: string;
  requestsInPersonVisit: boolean;
  submittedAt: string;
  status: 'pending' | 'account-created' | 'rejected';
  ngoId?: string;
  rejectionReason?: string;
}

export interface NewDemoNgoApplication extends NewDemoNgo {
  requestsInPersonVisit: boolean;
}

export interface DemoReport {
  id: string;
  projectId: string;
  project: string;
  reason: string;
  date: string;
  status: 'open' | 'reviewed' | 'dismissed';
}

export interface DemoAuditEntry {
  id: string;
  when: string;
  action: string;
  txHash: string;
}

export interface NewDemoProject {
  ngoId: string;
  ngoName: string;
  title: string;
  description: string;
  category: ProjectCategory;
  state: string;
  lga: string;
  goal: number;
  deadline: string;
  milestones: Array<{ title: string; amount: number }>;
}

interface DemoDataContextValue {
  projects: ProjectSummary[];
  donations: DemoDonation[];
  ngos: DemoNgo[];
  ngoApplications: DemoNgoApplication[];
  reports: DemoReport[];
  auditLog: DemoAuditEntry[];
  updates: string[];
  donate: (
    projectId: string,
    amount: number,
    sponsoredMilestone?: number,
    anonymous?: boolean,
  ) => string;
  submitEvidence: (
    projectId: string,
    milestoneIndex: number,
    evidenceHash: string,
    evidenceFiles: string[],
  ) => void;
  reviewMilestone: (
    projectId: string,
    milestoneIndex: number,
    approve: boolean,
    note?: string,
  ) => void;
  withdraw: (projectId: string, milestoneIndex: number) => void;
  recordExpense: (projectId: string, milestoneIndex: number, item: string, amount: number) => void;
  cancelProject: (projectId: string) => void;
  claimRefund: (donationId: string) => number;
  createProject: (project: NewDemoProject) => string;
  createNgoAccount: (ngo: NewDemoNgo) => { id: string; temporaryPassword: string };
  submitNgoApplication: (application: NewDemoNgoApplication) => string;
  approveNgoApplication: (applicationId: string) => {
    id: string;
    temporaryPassword: string;
  };
  rejectNgoApplication: (applicationId: string, reason: string) => void;
  uploadNgoDocuments: (ngoId: string, documents: string[]) => void;
  setNgoPassword: (ngoId: string, password: string) => void;
  reviewNgo: (ngoId: string, decision: 'approved' | 'rejected', reason?: string) => void;
  reportProject: (projectId: string, reason: string) => void;
  resolveReport: (reportId: string, status: 'reviewed' | 'dismissed') => void;
  pauseProject: (projectId: string) => void;
  clearDemoData: () => void;
}

interface DemoDataState {
  projects: ProjectSummary[];
  donations: DemoDonation[];
  ngos: DemoNgo[];
  ngoApplications: DemoNgoApplication[];
  reports: DemoReport[];
  auditLog: DemoAuditEntry[];
  updates: string[];
}

const SAMPLE_HASH = '0x8f2c4a19d3e7b105a98123456789abcdef0123456789abcdef01234567894a19';

function makeInitialState(): DemoDataState {
  return {
    projects: SEED_PROJECTS.map((project) => structuredClone(project)),
    donations: [
      {
        id: 'gift-1',
        projectId: '1',
        amount: 100,
        sponsoredMilestone: 1,
        anonymous: false,
        refunded: false,
        reported: false,
        createdAt: '2026-11-18T10:00:00Z',
        txHash: SAMPLE_HASH,
      },
      {
        id: 'gift-2',
        projectId: '2',
        amount: 50,
        anonymous: false,
        refunded: false,
        reported: false,
        createdAt: '2026-11-20T09:00:00Z',
        txHash: SAMPLE_HASH,
      },
      {
        id: 'gift-3',
        projectId: '3',
        amount: 30,
        anonymous: false,
        refunded: false,
        reported: true,
        createdAt: '2026-11-21T11:00:00Z',
        txHash: SAMPLE_HASH,
      },
      {
        id: 'gift-4',
        projectId: '5',
        amount: 20,
        anonymous: true,
        refunded: false,
        reported: false,
        createdAt: '2026-11-22T13:00:00Z',
        txHash: SAMPLE_HASH,
      },
    ],
    ngos: [
      {
        id: 'n1',
        name: 'Hope Bridge Foundation',
        contactName: 'Amina Musa',
        email: 'amina@hopebridge.demo',
        phone: '+234 800 000 1001',
        cac: 'RC 1048822',
        state: 'Taraba',
        lga: 'Jalingo',
        address: 'Jalingo, Taraba State',
        documents: ['CAC certificate', 'Trustee ID', 'Address proof'],
        status: 'approved' as const,
        password: 'TrustTrailDemo2026!',
      },
      {
        id: 'n2',
        name: 'Unity Youth Network',
        contactName: 'Daniel James',
        email: 'daniel@unityyouth.demo',
        phone: '+234 800 000 1002',
        cac: 'RC 1190347',
        state: 'Taraba',
        lga: 'Wukari',
        address: 'Wukari, Taraba State',
        documents: ['CAC certificate', 'Trustee ID'],
        status: 'pending' as const,
      },
    ],
    ngoApplications: [],
    reports: [
      {
        id: 'r1',
        projectId: '3',
        project: 'Clinic Equipment, Jos',
        reason: 'Receipts look copied',
        date: '6 Oct',
        status: 'open' as const,
      },
      {
        id: 'r2',
        projectId: '5',
        project: 'Hand Pumps, Takum',
        reason: 'No updates for 30 days',
        date: '5 Oct',
        status: 'open' as const,
      },
    ],
    auditLog: [
      {
        id: 'audit-1',
        when: '6 Oct 11:20',
        action: 'Approved milestone 1, Classroom Block',
        txHash: SAMPLE_HASH,
      },
      {
        id: 'audit-2',
        when: '5 Oct 16:02',
        action: 'Verified Hope Bridge Foundation',
        txHash: SAMPLE_HASH,
      },
    ],
    updates: [
      'Roof beams delivered (Classroom Block, today)',
      '1,000 USDC withdrawn for the foundation (Classroom Block, 4 Oct)',
      'New receipt: pump parts, 22 USDC (Church Borehole, 2 Oct)',
    ],
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function auditEntry(action: string): DemoAuditEntry {
  return {
    id: makeId('audit'),
    when: new Date().toLocaleString(),
    action,
    txHash: `0x${Date.now().toString(16).padStart(64, '0')}`,
  };
}

const DemoDataContext = createContext<DemoDataContextValue | null>(null);

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoDataState>(makeInitialState);

  const value = useMemo<DemoDataContextValue>(() => {
    function updateProject(
      projectId: string,
      update: (project: ProjectSummary) => ProjectSummary,
      action: string,
    ) {
      const project = state.projects.find((item) => item.id === projectId);
      if (!project) throw new Error('Project not found.');
      const updatedProject = update(project);
      setState((current) => {
        return {
          ...current,
          projects: current.projects.map((project) =>
            project.id === projectId ? updatedProject : project,
          ),
          auditLog: [auditEntry(`${action}: ${project.title}`), ...current.auditLog],
        };
      });
    }

    function createNgoAccount(ngo: NewDemoNgo, applicationId?: string) {
      if (
        !ngo.name.trim() ||
        !ngo.contactName.trim() ||
        !/^\S+@\S+\.\S+$/.test(ngo.email) ||
        !ngo.phone.trim() ||
        !ngo.cac.trim() ||
        !ngo.state.trim() ||
        !NIGERIAN_LGAS_BY_STATE[ngo.state]?.includes(ngo.lga) ||
        !ngo.address.trim()
      ) {
        throw new Error(
          'Complete every NGO profile field, use a valid email, and choose a valid state and local government area.',
        );
      }
      const email = ngo.email.trim().toLowerCase();
      if (
        state.ngos.some((item) => item.email.toLowerCase() === email) ||
        state.ngoApplications.some(
          (item) =>
            item.id !== applicationId &&
            item.status === 'pending' &&
            item.email.toLowerCase() === email,
        )
      ) {
        throw new Error('An NGO account with this email already exists.');
      }
      if (!window.crypto?.getRandomValues) {
        throw new Error('Secure one-time password generation is not available in this browser.');
      }
      const random = new Uint32Array(2);
      window.crypto.getRandomValues(random);
      const temporaryPassword = `${random[0].toString().padStart(10, '0')}${random[1]
        .toString()
        .padStart(10, '0')}`.slice(0, 12);
      const id = makeId('ngo');
      setState((current) => ({
        ...current,
        ngos: [
          {
            ...ngo,
            id,
            email,
            documents: [],
            status: 'invited',
            temporaryPassword,
          },
          ...current.ngos,
        ],
        auditLog: [auditEntry(`Created NGO account: ${ngo.name}`), ...current.auditLog],
      }));
      return { id, temporaryPassword };
    }

    return {
      ...state,
      donate(projectId, amount, sponsoredMilestone, anonymous = false) {
        if (!Number.isFinite(amount) || amount <= 0)
          throw new Error('Enter a donation greater than zero.');
        const project = state.projects.find((item) => item.id === projectId);
        if (!project || project.status !== 'open' || project.paused)
          throw new Error('This project is not accepting donations.');
        if (Date.now() >= new Date(project.deadline).getTime())
          throw new Error('This project is no longer accepting donations.');
        if (sponsoredMilestone !== undefined && !project.milestones[sponsoredMilestone]) {
          throw new Error('Choose a milestone in this project.');
        }
        const txHash = `0x${Date.now().toString(16).padStart(64, '0')}`;
        setState((current) => ({
          ...current,
          projects: current.projects.map((item) =>
            item.id === projectId ? { ...item, raised: item.raised + amount } : item,
          ),
          donations: [
            {
              id: makeId('gift'),
              projectId,
              amount,
              sponsoredMilestone,
              anonymous,
              refunded: false,
              reported: false,
              createdAt: new Date().toISOString(),
              txHash,
            },
            ...current.donations,
          ],
          updates: [
            `New ${amount.toLocaleString('en-US')} USDC donation to ${project.title}`,
            ...current.updates,
          ],
          auditLog: [auditEntry(`Donation added to ${project.title}`), ...current.auditLog],
        }));
        return txHash;
      },
      submitEvidence(projectId, milestoneIndex, evidenceHash, evidenceFiles) {
        const project = state.projects.find((item) => item.id === projectId);
        const milestone = project?.milestones[milestoneIndex];
        const previous = project?.milestones[milestoneIndex - 1];
        if (!project || project.status !== 'open' || project.paused)
          throw new Error('Evidence cannot be submitted for this project right now.');
        if (!milestone || !['Pending', 'Rejected'].includes(milestone.status) || !evidenceHash) {
          throw new Error('This milestone cannot accept new evidence.');
        }
        if (previous && previous.status !== 'Withdrawn')
          throw new Error('Finish and withdraw the previous milestone first.');
        if (previous && previous.spent < previous.withdrawn)
          throw new Error('Record spending for the previous milestone first.');
        updateProject(
          projectId,
          (project) => ({
            ...project,
            milestones: project.milestones.map((milestone) =>
              milestone.index === milestoneIndex
                ? {
                    ...milestone,
                    status: 'Submitted',
                    approvals: 0,
                    evidenceHash,
                    evidenceFiles,
                    detailLine: 'Evidence submitted and awaiting reviewer approval.',
                  }
                : milestone,
            ),
          }),
          `Evidence submitted for milestone ${milestoneIndex + 1}`,
        );
      },
      reviewMilestone(projectId, milestoneIndex, approve, note = '') {
        updateProject(
          projectId,
          (project) => ({
            ...project,
            milestones: project.milestones.map((milestone) => {
              if (milestone.index !== milestoneIndex) return milestone;
              if (milestone.status !== 'Submitted')
                throw new Error('This evidence is no longer awaiting review.');
              if (!approve && !note.trim())
                throw new Error('Add a reason before rejecting evidence.');
              const approvals = approve ? milestone.approvals + 1 : 0;
              const status =
                approve && approvals >= milestone.approvalThreshold
                  ? 'Approved'
                  : approve
                    ? 'Submitted'
                    : 'Rejected';
              return {
                ...milestone,
                approvals,
                status,
                detailLine: approve
                  ? `${approvals} of ${milestone.approvalThreshold} reviewers have approved this evidence.`
                  : `Evidence rejected: ${note.trim()}`,
              };
            }),
          }),
          `${approve ? 'Approved' : 'Rejected'} milestone ${milestoneIndex + 1}`,
        );
      },
      withdraw(projectId, milestoneIndex) {
        updateProject(
          projectId,
          (project) => {
            if (project.status !== 'open' || project.paused)
              throw new Error('Withdrawals are unavailable for this project.');
            const milestone = project.milestones[milestoneIndex];
            if (!milestone || milestone.status !== 'Approved')
              throw new Error('This milestone is not approved yet.');
            const previous = project.milestones[milestoneIndex - 1];
            if (previous && previous.status !== 'Withdrawn')
              throw new Error('Finish and withdraw the previous milestone first.');
            if (previous && previous.spent < previous.withdrawn)
              throw new Error('Record spending for the previous milestone first.');
            const available = project.raised - project.withdrawn;
            const amount = Math.min(milestone.amount - milestone.withdrawn, available);
            if (amount <= 0)
              throw new Error('There are no funds available for this milestone yet.');
            const milestones = project.milestones.map((item, index) => {
              if (index !== milestoneIndex) return item;
              const withdrawn = item.withdrawn + amount;
              return {
                ...item,
                withdrawn,
                status: withdrawn === item.amount ? ('Withdrawn' as const) : ('Approved' as const),
                detailLine: `${withdrawn.toLocaleString('en-US')} USDC withdrawn.`,
              };
            });
            const withdrawn = project.withdrawn + amount;
            const completed = milestones.every((item) => item.status === 'Withdrawn');
            return {
              ...project,
              milestones,
              withdrawn,
              status: completed ? 'completed' : project.status,
            };
          },
          `Withdrew milestone ${milestoneIndex + 1}`,
        );
        setState((current) => ({
          ...current,
          updates: [
            `Milestone ${milestoneIndex + 1} funds withdrawn from ${current.projects.find((project) => project.id === projectId)?.title ?? 'project'}`,
            ...current.updates,
          ],
        }));
      },
      recordExpense(projectId, milestoneIndex, item, amount) {
        if (!item.trim() || !Number.isFinite(amount) || amount <= 0)
          throw new Error('Enter a receipt item and a positive amount.');
        updateProject(
          projectId,
          (project) => {
            const milestone = project.milestones[milestoneIndex];
            if (!milestone || milestone.withdrawn - milestone.spent < amount)
              throw new Error('Expenses cannot be more than the amount withdrawn.');
            const expense = {
              id: makeId('expense'),
              milestoneIndex,
              item: item.trim(),
              expenseType: 'Materials' as const,
              amount,
              date: new Date().toISOString(),
              receiptUrl: '#demo-receipt',
              txHash: `0x${Date.now().toString(16).padStart(64, '0')}`,
            };
            return {
              ...project,
              spent: project.spent + amount,
              milestones: project.milestones.map((current) =>
                current.index === milestoneIndex
                  ? {
                      ...current,
                      spent: current.spent + amount,
                      detailLine: `${(current.spent + amount).toLocaleString('en-US')} USDC documented with receipts.`,
                    }
                  : current,
              ),
              expenses: [...project.expenses, expense],
            };
          },
          `Recorded expense for milestone ${milestoneIndex + 1}`,
        );
      },
      cancelProject(projectId) {
        const project = state.projects.find((item) => item.id === projectId);
        if (!project || project.status !== 'open')
          throw new Error('Only open projects can be cancelled.');
        updateProject(
          projectId,
          (project) => ({ ...project, status: 'cancelled' }),
          'Cancelled project',
        );
      },
      claimRefund(donationId) {
        const donation = state.donations.find((item) => item.id === donationId);
        if (!donation || donation.refunded)
          throw new Error('This donation has already been refunded or cannot be found.');
        const project = state.projects.find((item) => item.id === donation.projectId);
        if (!project || project.status !== 'cancelled' || project.raised <= 0)
          throw new Error('A refund is not available for this project.');
        const amount = Math.floor(
          (donation.amount * Math.max(0, project.raised - project.withdrawn)) / project.raised,
        );
        if (amount <= 0) throw new Error('There are no unwithdrawn funds available to refund.');
        setState((current) => ({
          ...current,
          donations: current.donations.map((item) =>
            item.id === donationId ? { ...item, refunded: true } : item,
          ),
          auditLog: [auditEntry(`Refund claimed for ${formatUsdc(amount)}`), ...current.auditLog],
        }));
        return amount;
      },
      createProject(input) {
        if (
          input.milestones.reduce((total, milestone) => total + milestone.amount, 0) !== input.goal
        ) {
          throw new Error('Milestone amounts must add up to the funding goal.');
        }
        if (!NIGERIAN_LGAS_BY_STATE[input.state]?.includes(input.lga)) {
          throw new Error('Choose a local government area that belongs to the selected state.');
        }
        const ngo = state.ngos.find((item) => item.id === input.ngoId);
        if (!ngo || ngo.status !== 'approved' || ngo.name !== input.ngoName) {
          throw new Error('Only a verified NGO can create a project.');
        }
        const id = makeId('project');
        const project: ProjectSummary = {
          id,
          ngoId: ngo.id,
          chainProjectId: 100 + state.projects.length,
          title: input.title.trim(),
          description: input.description.trim(),
          category: input.category,
          state: input.state,
          lga: input.lga || input.state,
          ngoName: ngo.name,
          ngoVerified: true,
          transparencyScore: 86,
          goal: input.goal,
          raised: 0,
          withdrawn: 0,
          spent: 0,
          deadline: new Date(`${input.deadline}T23:59:59`).toISOString(),
          status: 'open',
          paused: false,
          milestones: input.milestones.map((milestone, index) => ({
            index,
            title: milestone.title.trim(),
            description: milestone.title.trim(),
            amount: milestone.amount,
            status: 'Pending',
            withdrawn: 0,
            spent: 0,
            approvals: 0,
            approvalThreshold: 2,
            detailLine: 'Waiting for evidence from the NGO.',
          })),
          expenses: [],
        };
        setState((current) => ({
          ...current,
          projects: [project, ...current.projects],
          auditLog: [auditEntry(`Created project: ${project.title}`), ...current.auditLog],
        }));
        return id;
      },
      createNgoAccount,
      submitNgoApplication(application) {
        if (
          !application.name.trim() ||
          !application.contactName.trim() ||
          !/^\S+@\S+\.\S+$/.test(application.email) ||
          !application.phone.trim() ||
          !application.cac.trim() ||
          !application.state.trim() ||
          !NIGERIAN_LGAS_BY_STATE[application.state]?.includes(application.lga) ||
          !application.address.trim()
        ) {
          throw new Error(
            'Complete every organization field, use a valid email, and choose a valid state and local government area.',
          );
        }
        const email = application.email.trim().toLowerCase();
        if (
          state.ngos.some((item) => item.email.toLowerCase() === email) ||
          state.ngoApplications.some(
            (item) => item.email.toLowerCase() === email && item.status === 'pending',
          )
        ) {
          throw new Error('An NGO account or pending application already uses this email.');
        }
        const id = makeId('application');
        setState((current) => ({
          ...current,
          ngoApplications: [
            {
              id,
              ...application,
              name: application.name.trim(),
              email,
              submittedAt: new Date().toISOString(),
              status: 'pending',
            },
            ...current.ngoApplications,
          ],
          auditLog: [
            auditEntry(`Submitted NGO partnership application: ${application.name}`),
            ...current.auditLog,
          ],
        }));
        return id;
      },
      approveNgoApplication(applicationId) {
        const application = state.ngoApplications.find(
          (item) => item.id === applicationId && item.status === 'pending',
        );
        if (!application) throw new Error('This application is no longer awaiting review.');
        const account = createNgoAccount(application, application.id);
        setState((current) => ({
          ...current,
          ngoApplications: current.ngoApplications.map((item) =>
            item.id === applicationId
              ? { ...item, status: 'account-created', ngoId: account.id }
              : item,
          ),
          auditLog: [
            auditEntry(`Approved NGO application: ${application.name}`),
            ...current.auditLog,
          ],
        }));
        return account;
      },
      rejectNgoApplication(applicationId, reason) {
        if (!reason.trim()) throw new Error('Add a reason before rejecting this application.');
        const application = state.ngoApplications.find(
          (item) => item.id === applicationId && item.status === 'pending',
        );
        if (!application) throw new Error('This application is no longer awaiting review.');
        setState((current) => ({
          ...current,
          ngoApplications: current.ngoApplications.map((item) =>
            item.id === applicationId
              ? { ...item, status: 'rejected', rejectionReason: reason.trim() }
              : item,
          ),
          auditLog: [
            auditEntry(`Rejected NGO application: ${application.name}`),
            ...current.auditLog,
          ],
        }));
      },
      uploadNgoDocuments(ngoId, documents) {
        if (documents.length < 3) {
          throw new Error('Submit the CAC certificate, trustee ID, and address proof.');
        }
        const ngo = state.ngos.find((item) => item.id === ngoId);
        if (!ngo || ngo.status === 'approved') {
          throw new Error('This NGO account cannot submit verification documents.');
        }
        setState((current) => ({
          ...current,
          ngos: current.ngos.map((ngo) =>
            ngo.id === ngoId && ngo.status !== 'approved'
              ? {
                  ...ngo,
                  documents,
                  status: 'pending',
                  rejectionReason: undefined,
                }
              : ngo,
          ),
          auditLog: [auditEntry('NGO submitted verification documents'), ...current.auditLog],
        }));
      },
      setNgoPassword(ngoId, password) {
        if (password.length < 12) {
          throw new Error('Choose a new password with at least 12 characters.');
        }
        const ngo = state.ngos.find((item) => item.id === ngoId);
        if (!ngo?.temporaryPassword) {
          throw new Error('This one-time password has already been used.');
        }
        setState((current) => ({
          ...current,
          ngos: current.ngos.map((item) =>
            item.id === ngoId
              ? { ...item, password, temporaryPassword: undefined }
              : item,
          ),
          auditLog: [auditEntry(`NGO account password changed: ${ngo.name}`), ...current.auditLog],
        }));
      },
      reviewNgo(ngoId, decision, reason) {
        if (decision === 'rejected' && !reason?.trim())
          throw new Error('Add a reason before rejecting this NGO.');
        const ngo = state.ngos.find((item) => item.id === ngoId);
        if (!ngo || (decision === 'approved' && ngo.documents.length < 3))
          throw new Error('This NGO must submit all three verification documents before approval.');
        setState((current) => ({
          ...current,
          ngos: current.ngos.map((ngo) =>
            ngo.id === ngoId
              ? {
                  ...ngo,
                  status: decision,
                  rejectionReason: decision === 'rejected' ? reason?.trim() : undefined,
                }
              : ngo,
          ),
          auditLog: [
            auditEntry(`${decision === 'approved' ? 'Approved' : 'Rejected'} NGO registration`),
            ...current.auditLog,
          ],
        }));
      },
      reportProject(projectId, reason) {
        const project = state.projects.find((item) => item.id === projectId);
        if (!project || !reason.trim())
          throw new Error('Choose a project and add a report reason.');
        setState((current) => ({
          ...current,
          reports: [
            {
              id: makeId('report'),
              projectId,
              project: project.title,
              reason: reason.trim(),
              date: new Date().toLocaleDateString(),
              status: 'open',
            },
            ...current.reports,
          ],
          donations: current.donations.map((donation) =>
            donation.projectId === projectId ? { ...donation, reported: true } : donation,
          ),
          auditLog: [auditEntry(`Reported project: ${project.title}`), ...current.auditLog],
        }));
      },
      resolveReport(reportId, status) {
        setState((current) => ({
          ...current,
          reports: current.reports.map((report) =>
            report.id === reportId ? { ...report, status } : report,
          ),
          auditLog: [
            auditEntry(`${status === 'dismissed' ? 'Dismissed' : 'Reviewed'} project report`),
            ...current.auditLog,
          ],
        }));
      },
      pauseProject(projectId) {
        updateProject(projectId, (project) => ({ ...project, paused: true }), 'Paused project');
      },
      clearDemoData() {
        setState(makeInitialState());
      },
    };
  }, [state]);

  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useDemoData(): DemoDataContextValue {
  const context = useContext(DemoDataContext);
  if (!context) throw new Error('useDemoData must be used within DemoDataProvider.');
  return context;
}
