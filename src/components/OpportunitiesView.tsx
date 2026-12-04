import React, { useMemo, useState } from 'react';
import { Bell, BellRing, ExternalLink, Info, ArrowRight } from 'lucide-react';
import { usePathPilot } from '../context/PathPilotContext';
import { SAMPLE_OPPORTUNITIES } from '../data/opportunities';
import type { OpportunityCategory } from '../types/pathpilot';

const FILTER_OPTIONS: Array<'All' | OpportunityCategory> = [
  'All',
  'Hackathon',
  'Olympiad',
  'Scholarship',
  'Coding Contest',
  'Workshop',
  'Internship',
];

export const OpportunitiesView: React.FC = () => {
  const { state, selectedCareer, toggleSavedOpportunity, setActiveSection } = usePathPilot();
  const [filter, setFilter] = useState<'All' | OpportunityCategory>('All');

  const filteredOpportunities = useMemo(() => {
    if (filter === 'All') return SAMPLE_OPPORTUNITIES;
    return SAMPLE_OPPORTUNITIES.filter((item) => item.category === filter);
  }, [filter]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-teal-700">Step 4 · Where can I participate?</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-semibold text-slate-900">
            Student Opportunities Board
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Curated for Class 10–12 students in India
            {selectedCareer ? ` exploring ${selectedCareer.title}` : ''}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveSection('agent')}
          className="min-h-[44px] inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          Saved to Action Plan ({state.savedOpportunityIds.length})
          <ArrowRight className="h-4 w-4 text-indigo-600" />
        </button>
      </div>

      {/* Sample data & verification disclosure */}
      <div className="rounded-xl border border-slate-200 bg-slate-100/70 px-4 py-3 flex items-start gap-3 text-xs text-slate-700">
        <Info className="h-4 w-4 text-indigo-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <span className="font-semibold text-slate-900">
            Sample curated board · AI suggested, verify on the official site:
          </span>{' '}
          Exact registration dates shift each academic year across CBSE, state boards, and NSP.
          Click “Remind me” to include an opportunity in your weekly PathPilot action plan.
        </p>
      </div>

      {/* Category Filter */}
      <div
        className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit"
        role="group"
        aria-label="Filter opportunities by type"
      >
        {FILTER_OPTIONS.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredOpportunities.map((opp) => {
          const isSaved = state.savedOpportunityIds.includes(opp.id);
          return (
            <article
              key={opp.id}
              className={`rounded-2xl border bg-white p-6 flex flex-col justify-between gap-5 ${
                isSaved ? 'border-teal-600/60' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  <span className="text-indigo-700 font-semibold">{opp.category}</span>{' '}
                  <span aria-hidden="true">·</span> {opp.organizer}{' '}
                  <span aria-hidden="true">·</span> {opp.level}
                </p>

                <h2 className="text-lg font-semibold text-slate-900">{opp.title}</h2>

                <p className="text-sm text-slate-600 leading-relaxed">{opp.whyFitsYou}</p>

                <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs">
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">Eligibility:</span>{' '}
                    {opp.eligibility}
                  </p>
                  <p className="text-slate-600">
                    <span className="font-semibold text-slate-800">Typical Window:</span>{' '}
                    {opp.deadlinePeriod}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => toggleSavedOpportunity(opp.id)}
                  className={`min-h-[44px] inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSaved
                      ? 'bg-teal-600 text-white hover:bg-teal-700'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <BellRing className="h-4 w-4" />
                      Added to Action Plan
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4" />
                      Remind me
                    </>
                  )}
                </button>

                <a
                  href={opp.officialDomain}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-indigo-700 px-2 whitespace-nowrap shrink-0"
                >
                  Verify official site
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
