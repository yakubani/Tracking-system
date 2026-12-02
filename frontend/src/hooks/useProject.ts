import { useDemoData } from './useDemoData';
import type { ProjectFilters } from '../lib/api';

export function useProjects(filters: ProjectFilters) {
  const { projects } = useDemoData();
  const data = projects.filter((project) => {
    if (filters.category && filters.category !== 'All' && project.category !== filters.category)
      return false;
    if (filters.state && filters.state !== 'All' && project.state !== filters.state) return false;
    if (filters.status && filters.status !== 'All' && project.status !== filters.status)
      return false;
    if (filters.q?.trim()) {
      const search = filters.q.trim().toLowerCase();
      if (
        ![project.title, project.ngoName, project.state, project.lga].some((value) =>
          value.toLowerCase().includes(search),
        )
      )
        return false;
    }
    return true;
  });
  return { data, isLoading: false, isError: false, refetch: async () => data };
}

export function useProject(id: string | undefined) {
  const { projects } = useDemoData();
  const data = projects.find((project) => project.id === id) ?? null;
  return { data, isLoading: false, isError: false, refetch: async () => data };
}
