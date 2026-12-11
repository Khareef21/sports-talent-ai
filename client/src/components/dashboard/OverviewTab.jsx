import React from 'react';
import AppIcon from '../ui/AppIcon';

export default function OverviewTab({ athlete, assessments = [], onStartAssessment, onViewReport }) {
  const hasAssessments = assessments.length > 0;

  const latestVerticalJump = assessments.find((a) => a.testType === 'VERTICAL_JUMP');
  const latestLongJump = assessments.find((a) => a.testType === 'LONG_JUMP');
  const jumpHeight = latestVerticalJump?.resultData?.metrics?.jump_height_cm;

  let overallScoreStr = '--';
  if (hasAssessments) {
    if (latestVerticalJump?.resultData?.metrics?.measurement_confidence !== undefined) {
      overallScoreStr = `${Math.round(latestVerticalJump.resultData.metrics.measurement_confidence)}/100`;
    } else if (latestLongJump?.resultData?.metrics?.technique_score) {
      overallScoreStr = `${Math.round(latestLongJump.resultData.metrics.technique_score)}/100`;
    }
  }

  return (
    <div className="flex flex-col gap-6 text-[#fff9f2]">
      {/* Hero Athlete Banner (Navy Depth) */}
      <section className="panel-navy-depth hairline-border rounded-xl p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex w-fit items-center px-3 py-1 rounded-full bg-[#0b0a09]/60 hairline-border font-label text-xs font-medium text-[#f59e0b]">
              {athlete.primarySport || 'Vertical Jump'}
            </span>
            {athlete.position && (
              <span className="inline-flex w-fit items-center px-3 py-1 rounded-full bg-[#0b0a09]/60 hairline-border font-label text-xs font-medium text-[#fff9f2]">
                {athlete.position}
              </span>
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-[40px] sm:leading-[46px] text-[#fff9f2]">
            {athlete.fullName}
          </h2>
          <p className="font-body text-sm text-[#a8a29e]">
            {athlete.age} yrs · {athlete.gender} · {athlete.location}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartAssessment}
          className="btn-grad-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            auto_awesome
          </span>
          <span>Start New Assessment</span>
        </button>
      </section>

      {/* 4 Metric Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Overall Athletic Score
          </span>
          <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">
            {overallScoreStr}
          </p>
          <span className="font-body text-sm text-[#a8a29e]">
            {hasAssessments ? `Based on ${assessments.length} verified trial(s)` : 'No assessments completed'}
          </span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Explosiveness (Jump)
          </span>
          <p className="font-mono text-2xl font-semibold text-[#f59e0b] tabular-nums">
            {jumpHeight !== undefined ? `${jumpHeight} cm` : '--'}
          </p>
          <span className="font-body text-sm text-[#a8a29e]">Vertical jump metric</span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Agility / Speed
          </span>
          <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">--</p>
          <span className="font-body text-sm text-[#a8a29e]">Sprint &amp; shuttle pending</span>
        </article>

        <article className="bg-[#151311] hairline-border rounded-xl p-6 flex flex-col justify-between gap-2">
          <span className="font-label text-xs font-medium text-[#a8a29e] uppercase">
            Completed Assessments
          </span>
          <p className="font-mono text-2xl font-semibold text-[#fff9f2] tabular-nums">
            {assessments.length}
          </p>
          <span className="font-body text-sm text-[#a8a29e]">Verified trial records</span>
        </article>
      </section>

      {/* Recent Assessments Section */}
      <section className="bg-[#151311] hairline-border rounded-xl p-6 sm:p-8 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="font-label text-xs font-medium tracking-wider text-[#f59e0b] uppercase">
              Assessment Log
            </span>
            <h3 className="font-headline text-xl text-[#fff9f2]">Recent Assessments</h3>
          </div>
          {hasAssessments && (
            <span className="font-mono text-xs text-[#a8a29e] tabular-nums">
              {assessments.length} Total Record(s)
            </span>
          )}
        </div>

        {!hasAssessments ? (
          <div className="bg-[#1d1a17] hairline-border rounded-xl p-8 flex flex-col items-center text-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#151311] hairline-border flex items-center justify-center">
              <span className="material-symbols-outlined text-[20px] text-[#f59e0b]">
                monitoring
              </span>
            </div>
            <div className="flex flex-col gap-1 max-w-md">
              <h4 className="font-title text-base font-semibold text-[#fff9f2]">
                No assessments yet
              </h4>
              <p className="font-body text-sm text-[#a8a29e]">
                You haven&apos;t recorded any athletic trials yet. Start your first vertical jump assessment to baseline your performance metrics.
              </p>
            </div>
            <button
              type="button"
              onClick={onStartAssessment}
              className="btn-grad-primary inline-flex items-center gap-1.5 px-6 py-3 rounded-xl font-label text-sm font-semibold text-[#fff9f2] hover:opacity-90 transition cursor-pointer"
            >
              <span>Take Your First Assessment</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {assessments.slice(0, 5).map((record) => {
              const res = record.resultData;
              const isLong = record.testType === 'LONG_JUMP';
              const metricStr = isLong
                ? `${res?.metrics?.distance_m ?? res?.metrics?.jump_distance_m ?? '--'} m`
                : `${res?.metrics?.jump_height_cm || '--'} cm`;
              const tierStr = isLong ? 'Long Jump Trial' : 'Verified Trial';
              const formattedDate = new Date(record.date).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              });

              return (
                <div
                  key={record.id}
                  className="bg-[#1d1a17] hairline-border rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#f59e0b]/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#151311] hairline-border flex items-center justify-center shrink-0 text-[#f59e0b]">
                      <AppIcon name={isLong ? 'run' : 'trend'} size={19} />
                    </div>
                    <div>
                      <p className="font-title font-semibold text-[#fff9f2] text-sm">
                        {record.testName}
                      </p>
                      <p className="font-body text-xs text-[#a8a29e]">
                        Recorded on {formattedDate}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 justify-between sm:justify-end">
                    <div className="text-right">
                      <p className="font-mono text-lg font-semibold text-[#f59e0b] tabular-nums">
                        {metricStr}
                      </p>
                      <span className="font-label text-[11px] text-[#22c55e]">{tierStr}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewReport(res)}
                      className="bg-[#151311] hairline-border px-3 py-1.5 rounded-xl text-xs font-semibold text-[#fff9f2] hover:border-[#f59e0b]/50 transition cursor-pointer"
                    >
                      View Report →
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
