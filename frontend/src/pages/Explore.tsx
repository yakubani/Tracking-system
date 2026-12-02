import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

import { Button } from '../components/Button';
import { EmptyState, ErrorBanner } from '../components/EmptyState';
import { ProjectCard } from '../components/ProjectCard';
import { useDemoData } from '../hooks/useDemoData';
import { useProjects } from '../hooks/useProject';
import { formatUsdc } from '../lib/format';
import { EXPLORE_CATEGORIES, type ProjectCategory } from '../lib/seedData';

const VALID_CATEGORIES = new Set<string>(EXPLORE_CATEGORIES.map((category) => category.value));

export function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { projects: sampleProjects } = useDemoData();

  const rawCategory = searchParams.get('category') ?? 'All';
  const category: ProjectCategory | 'All' = VALID_CATEGORIES.has(rawCategory)
    ? (rawCategory as ProjectCategory | 'All')
    : 'All';
  const stateFilter = searchParams.get('state') ?? 'All';
  const searchQuery = searchParams.get('q') ?? '';

  const openSampleProjects = useMemo(
    () =>
      sampleProjects.filter(
        (project) =>
          project.status === 'open' &&
          !project.paused &&
          Date.now() < new Date(project.deadline).getTime(),
      ),
    [sampleProjects],
  );
  const availableStates = useMemo(
    () => ['All', ...Array.from(new Set(openSampleProjects.map((project) => project.state))).sort()],
    [openSampleProjects],
  );

  const { data, isLoading, isError, refetch } = useProjects({
    category,
    state: stateFilter,
    q: searchQuery,
    status: 'open',
  });
  const projects =
    data?.filter(
      (project) =>
        !project.paused && Date.now() < new Date(project.deadline).getTime(),
    ) ?? [];
  const totalRaised = openSampleProjects.reduce((total, project) => total + project.raised, 0);
  const verifiedNgoCount = new Set(
    openSampleProjects.filter((project) => project.ngoVerified).map((project) => project.ngoName),
  ).size;

  const updateParams = (updates: { category?: string; state?: string; q?: string }) => {
    const next = new URLSearchParams(searchParams);

    if (updates.category !== undefined) {
      if (updates.category === 'All') {
        next.delete('category');
      } else {
        next.set('category', updates.category);
      }
    }
    if (updates.state !== undefined) {
      if (updates.state === 'All') {
        next.delete('state');
      } else {
        next.set('state', updates.state);
      }
    }
    if (updates.q !== undefined) {
      if (!updates.q.trim()) {
        next.delete('q');
      } else {
        next.set('q', updates.q);
      }
    }

    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <main className="page-shell stack-lg tt-explore-page">
      <section className="tt-home__section stack-md" aria-labelledby="projects-title">
        <div className="tt-home__section-heading stack-sm">
          <span className="tt-home__eyebrow">Projects from verified NGO partners</span>
          <h1 id="projects-title" className="type-page-title">
            Projects open for support
          </h1>
          <p className="type-body">
            Compare active campaigns, funding goals, locations, and milestone progress. Open a
            project to review its details and donate.
          </p>
        </div>

        <div className="tt-home__stats" aria-label="Campaign totals">
          <div className="tt-home__stat">
            <strong>{openSampleProjects.length}</strong>
            <span>projects accepting donations</span>
          </div>
          <div className="tt-home__stat">
            <strong>{formatUsdc(totalRaised)}</strong>
            <span>raised across active campaigns</span>
          </div>
          <div className="tt-home__stat">
            <strong>{verifiedNgoCount}</strong>
            <span>verified NGO partners</span>
          </div>
        </div>

        <section className="tt-filters" aria-label="Filter projects">
          <div className="tt-chips" role="group" aria-label="Project categories">
            {EXPLORE_CATEGORIES.map((item) => {
              const pressed = category === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  className="tt-chip"
                  aria-pressed={pressed}
                  onClick={() => updateParams({ category: item.value })}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="tt-filter-controls">
            <label className="tt-field">
              <span className="tt-field__label">Search projects or NGOs</span>
              <input
                type="search"
                className="tt-input"
                placeholder="Search by project, NGO, or LGA"
                value={searchQuery}
                onChange={(event) => updateParams({ q: event.target.value })}
              />
            </label>

            <label className="tt-field">
              <span className="tt-field__label">State</span>
              <select
                className="tt-select"
                value={stateFilter}
                onChange={(event) => updateParams({ state: event.target.value })}
              >
                {availableStates.map((state) => (
                  <option key={state} value={state}>
                    {state === 'All' ? 'All states' : state}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {isError ? (
          <ErrorBanner
            title="Could not load projects"
            message="Check your connection and try loading the project list again."
            action={
              <Button variant="secondary" onClick={() => void refetch()}>
                Try again
              </Button>
            }
          />
        ) : isLoading ? (
          <section className="tt-project-grid" aria-label="Loading projects">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="tt-skeleton-card" aria-hidden="true">
                <div className="tt-skeleton-line" style={{ width: '45%' }} />
                <div className="stack-xs">
                  <div className="tt-skeleton-line" style={{ width: '80%', height: 20 }} />
                  <div className="tt-skeleton-line" style={{ width: '60%' }} />
                </div>
                <div className="tt-skeleton-line" style={{ width: '100%', height: 16 }} />
                <div className="tt-skeleton-line" style={{ width: '70%' }} />
              </div>
            ))}
          </section>
        ) : projects.length === 0 ? (
          <EmptyState
            title="No projects match"
            description="No active projects match these filters. Clear filters to see all available campaigns."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <section className="tt-project-grid" aria-label="Projects open for support">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </section>
        )}
      </section>
    </main>
  );
}
