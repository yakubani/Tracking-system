import { SEED_PROJECTS, type ProjectCategory, type ProjectSummary } from './seedData';

export interface ProjectFilters {
  category?: ProjectCategory | 'All';
  state?: string;
  status?: string;
  q?: string;
}

export function listProjects(filters: ProjectFilters = {}): ProjectSummary[] {
  return SEED_PROJECTS.filter((project) => {
    if (filters.category && filters.category !== 'All' && project.category !== filters.category)
      return false;
    if (filters.state && filters.state !== 'All' && project.state !== filters.state) return false;
    if (filters.status && filters.status !== 'All' && project.status !== filters.status)
      return false;
    if (filters.q?.trim()) {
      const query = filters.q.trim().toLowerCase();
      if (
        ![project.title, project.ngoName, project.state, project.lga].some((value) =>
          value.toLowerCase().includes(query),
        )
      ) {
        return false;
      }
    }
    return true;
  });
}

export function getProjectById(id: string): ProjectSummary | null {
  return SEED_PROJECTS.find((project) => project.id === id) ?? null;
}
