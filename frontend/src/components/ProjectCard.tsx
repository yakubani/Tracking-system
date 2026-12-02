import { Link } from 'react-router-dom';

import { formatDaysLeft } from '../lib/format';
import type { ProjectSummary } from '../lib/seedData';
import { FundingProgressBar } from './FundingProgressBar';
import { MilestoneProgressBar } from './MilestoneProgressBar';
import { StatusBadge } from './StatusBadge';

export interface ProjectCardProps {
  project: ProjectSummary;
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <article className="tt-project-card">
      <div className="tt-project-card__top">
        <StatusBadge tone="blue">{project.category}</StatusBadge>
        {project.status === 'completed' ? (
          <StatusBadge tone="green">Completed</StatusBadge>
        ) : project.status === 'cancelled' ? (
          <StatusBadge tone="red">Cancelled</StatusBadge>
        ) : project.paused ? (
          <StatusBadge tone="amber">Paused</StatusBadge>
        ) : (
          <StatusBadge tone="neutral">{project.state}</StatusBadge>
        )}
      </div>

      <div className="stack-xs">
        <h2 className="type-card-title">
          <Link to={`/projects/${project.id}`} className="tt-project-card__link">
            {project.title}
          </Link>
        </h2>
        <p className="type-small">
          {project.ngoName} · Score {project.transparencyScore}
        </p>
      </div>

      <FundingProgressBar label={project.title} raised={project.raised} goal={project.goal} />
      <MilestoneProgressBar label={project.title} milestones={project.milestones} />

      <div className="tt-project-card__footer">
        <span>
          {project.status === 'completed' ? 'Completed' : formatDaysLeft(project.deadline)}
        </span>
      </div>
    </article>
  );
}
