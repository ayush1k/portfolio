import React, { useState, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { PortfolioContext } from '../context/PortfolioContext';

/* ── Expandable project card (accordion) ── */
const ProjectCard = ({ project, onOpenChatbot }) => {
  const { theme } = useContext(ThemeContext);
  const [open, setOpen] = useState(false);

  const cardBg      = theme === 'dark' ? 'bg-gradient-to-br from-[#2a2418] via-[#272318] to-[#242016]' : 'bg-orange-50';
  const cardBorder  = theme === 'dark'
    ? 'border-[#5c4a1e] hover:border-orange-500/40'
    : 'border-orange-200 hover:border-orange-300';
  const titleColor  = theme === 'dark' ? 'text-[#5b9bd5]'    : 'text-black';
  const chevronColor= theme === 'dark' ? 'text-[#857f72]'    : 'text-black';
  const bodyText    = theme === 'dark' ? 'text-[#857f72]'    : 'text-gray-700';
  const techBadge   = theme === 'dark' ? 'bg-[#242420] border-[#3e3416] text-[#857f72] font-mono' : 'bg-white border-orange-200/60 text-black font-mono';
  const hoverRow    = theme === 'dark' ? 'hover:bg-[#2d271a]' : 'hover:bg-orange-100/40';
  const divider     = theme === 'dark' ? 'border-[#3e3416]'  : 'border-orange-200/60';

  return (
    <div className={`border rounded-lg overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:shadow-md ${cardBg} ${cardBorder}`}>
      {/* Header row — always visible */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`w-full flex justify-between items-center text-left p-3 cursor-pointer transition-colors ${hoverRow}`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {/* Dot avatar */}
          <span className={`w-4 h-4 rounded-full flex-shrink-0 ${theme === 'dark' ? 'bg-[#3e3416]' : 'bg-orange-200'}`} />
          <h3 className={`font-medium text-xs truncate ${titleColor}`}>{project.title}</h3>

          {project.title === 'RAG-based Digital Twin Portfolio Chatbot' ? (
            <button
              onClick={e => {
                e.stopPropagation();
                if (onOpenChatbot) onOpenChatbot();
              }}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium text-orange-500 border border-orange-300 bg-orange-50 hover:bg-orange-100 transition-colors leading-none flex-shrink-0 cursor-pointer"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
              Live
            </button>
          ) : (
            project.liveUrl && project.liveUrl !== '#' && project.liveUrl !== '' && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={e => e.stopPropagation()}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium text-orange-500 border border-orange-300 bg-orange-50 hover:bg-orange-100 transition-colors leading-none flex-shrink-0"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                Live
              </a>
            )
          )}

          {project.videoUrl && (
            <a
              href={project.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium text-red-500 border border-red-300 bg-red-50 hover:bg-red-100 transition-colors leading-none flex-shrink-0"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              Demo
            </a>
          )}
        </div>
        <div className="flex items-center gap-2 flex-shrink-0 ml-2">
          {project.githubUrl && project.githubUrl !== '#' && project.githubUrl !== '' && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={e => e.stopPropagation()}
              className={`text-xs font-medium border cursor-pointer px-2 py-0.5 rounded transition-colors ${
                theme === 'dark'
                  ? 'text-[#5b9bd5] border-[#3a4f6a] hover:bg-[#1a2535]'
                  : 'text-[#179cf0] border-[#2fa7ff] hover:bg-blue-50'
              }`}
            >
              GitHub
            </a>
          )}
          <svg
            stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24"
            strokeLinecap="round" strokeLinejoin="round"
            className={`transition-transform duration-200 ${chevronColor} ${open ? 'rotate-180' : ''}`}
            height="14" width="14"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
      </button>

      {/* Expandable body */}
      {open && (
        <div className="px-4 pb-4 pt-1">
          {/* Architecture / Tech Stack section - separated from case study body */}
          {project.technologies && project.technologies.length > 0 && (
            <div className={`pb-3 mb-3 border-b ${divider}`}>
              <div className="text-[10px] font-bold uppercase tracking-wider text-orange-500 dark:text-orange-400 mb-1.5">
                Architecture / Tech Stack
              </div>
              <div className="flex flex-wrap items-center gap-1">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] border font-medium ${techBadge}`}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Technical Case Study Points */}
          <div className="space-y-2 text-xs leading-relaxed">
            {project.problem && (
              <div className="flex items-start gap-2">
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/20 shrink-0 mt-0.5">
                  Problem
                </span>
                <p className={bodyText}>{project.problem}</p>
              </div>
            )}

            {project.architecture && (
              <div className="flex items-start gap-2">
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0 mt-0.5">
                  Architecture
                </span>
                <p className={bodyText}>{project.architecture}</p>
              </div>
            )}

            {project.outcome && (
              <div className="flex items-start gap-2">
                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shrink-0 mt-0.5">
                  Outcome
                </span>
                <p className={bodyText}>{project.outcome}</p>
              </div>
            )}

            {/* Fallback to bullets if present */}
            {project.bullets && project.bullets.length > 0 && !project.problem && (
              <ul className="space-y-1.5">
                {project.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className={`w-1 h-1 rounded-full flex-shrink-0 mt-1.5 ${theme === 'dark' ? 'bg-[#5b9bd5]' : 'bg-[#179cf0]'}`} />
                    <span className={`text-xs leading-relaxed ${bodyText}`}>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ── Projects section ── */
const Projects = ({ onOpenChatbot }) => {
  const { theme } = useContext(ThemeContext);
  const { portfolio } = useContext(PortfolioContext);
  const projectsData = Array.isArray(portfolio.projects) ? portfolio.projects : [];

  const headingColor = theme === 'dark' ? 'text-[#e8e6e1]' : 'text-gray-800';
  const divider      = theme === 'dark' ? 'border-[#2a2a28]': 'border-gray-200';

  return (
    <section id="projects" className="scroll-mt-20 space-y-2">
      <h2 className={`text-base font-semibold border-b-2 border-dashed pb-2 mb-3 ${headingColor} ${divider}`}>
        Projects
      </h2>
      <div className="space-y-2">
        {projectsData.map((p) => (
          <ProjectCard key={p.id} project={p} onOpenChatbot={onOpenChatbot} />
        ))}
      </div>
    </section>
  );
};

export default Projects;

