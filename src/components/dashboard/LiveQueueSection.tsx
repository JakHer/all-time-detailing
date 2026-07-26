import { useNavigate } from 'react-router-dom';
import type { LiveJob } from '../../features/dashboard/types';
import { formatShortDate, getTodayDateString } from '../../lib/dateUtils';
import { SelectableListItem } from '../entity/SelectableListItem';
import { StatusBadge } from '../primitives/StatusBadge';
import { Skeleton } from '../primitives/Skeleton';

type LiveQueueSectionProps = {
  queue?: LiveJob[];
  isLoading: boolean;
};

const getJobsLabel = (count: number) => {
  if (count === 1) return 'zlecenie dziś';
  if (count >= 2 && count <= 4) return 'zlecenia dziś';
  return 'zleceń dziś';
};

export const LiveQueueSection = ({
  queue,
  isLoading,
}: LiveQueueSectionProps) => {
  const navigate = useNavigate();
  const jobs = queue ?? [];
  const todayDate = formatShortDate(getTodayDateString());
  const readyCount = jobs.filter(
    (job) => job.status === 'Gotowa do odbioru',
  ).length;
  const activeCount = jobs.filter(
    (job) =>
      job.status === 'Nowa' ||
      job.status === 'Potwierdzona' ||
      job.status === 'W realizacji',
  ).length;
  const cancelledCount = jobs.filter(
    (job) => job.status === 'Anulowana',
  ).length;
  const statusLabelParts = [
    activeCount > 0 ? `${activeCount} aktywne` : null,
    readyCount > 0 ? `${readyCount} gotowe do odbioru` : null,
    cancelledCount > 0 ? `${cancelledCount} anulowane` : null,
  ].filter(Boolean) as string[];

  return (
    <article className="rounded-lg border border-ink/10 bg-paper p-4 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:rounded-lg sm:p-7">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500 sm:text-xs sm:text-stone-400">
            Rytm dnia
          </p>
          <h3 className="mt-1 text-2xl font-semibold tracking-tight text-ink sm:mt-2 sm:text-3xl sm:tracking-[-0.04em]">
            Kolejka zleceń
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 md:justify-end">
          {isLoading ? (
            <>
              <Skeleton className="h-8 w-16 rounded-full" />
              <Skeleton className="h-8 w-32 rounded-full" />
              <Skeleton className="h-8 w-40 rounded-full" />
            </>
          ) : (
            <>
              <div className="inline-flex w-fit whitespace-nowrap rounded-full border border-accent-200/20 bg-accent-300/12 px-3 py-1 text-[10px] font-semibold text-accent-700 sm:text-xs">
                {todayDate}
              </div>
              <div className="inline-flex w-fit whitespace-nowrap rounded-full border border-ink/12 bg-paper px-3 py-1 text-[10px] font-semibold text-ink sm:text-xs">
                {jobs.length} {getJobsLabel(jobs.length)}
              </div>
              {statusLabelParts.length > 0 ? (
                <div className="hidden items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3 py-1 text-[10px] font-medium text-stone-600 sm:inline-flex sm:text-xs">
                  {statusLabelParts.join(' • ')}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-24 rounded-lg sm:h-27.5 sm:rounded-lg"
            />
          ))
        ) : jobs.length === 0 ? (
          <div className="rounded-lg border border-dashed border-ink/10 bg-paper px-4 py-8 text-center text-sm leading-7 text-stone-400 sm:rounded-lg">
            Brak zaplanowanych wizyt na dziś.
          </div>
        ) : (
          jobs.map((job, index) => (
            <div key={`${job.id}-${job.time}-${index}`}>
              <SelectableListItem
                onClick={() =>
                  navigate(`/rezerwacje?date=${job.date}&booking=${job.id}`)
                }
                isActive={false}
                mobileLeading={
                  <div className="truncate text-sm font-semibold tracking-[-0.03em] text-ink">
                    {job.time}
                  </div>
                }
                mobileBody={
                  <p className="truncate text-sm font-medium text-ink">
                    {job.vehicle} <span className="text-stone-500">|</span>{' '}
                    <span className="text-stone-400">{job.client}</span>
                  </p>
                }
                mobileTrailing={
                  <div
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${getStatusDotClassName(job.status)}`}
                    aria-hidden="true"
                  />
                }
                desktopLeading={
                  <div className="text-base font-semibold tracking-[-0.03em] text-ink">
                    {job.time}
                  </div>
                }
                desktopBody={
                  <>
                    <p className="truncate text-sm font-semibold text-ink">
                      {job.vehicle}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-400">
                      {job.client}
                      <span className="px-1 text-stone-500">|</span>
                      {job.service}
                    </p>
                  </>
                }
                desktopTrailing={
                  <>
                    <p className="truncate text-xs text-stone-600">
                      {job.amount}
                    </p>
                    <div className="mt-1 flex justify-end">
                      <StatusBadge status={job.status} />
                    </div>
                  </>
                }
              />
            </div>
          ))
        )}
      </div>
    </article>
  );
};

const getStatusDotClassName = (status: LiveJob['status']) => {
  switch (status) {
    case 'Nowa':
      return 'bg-sky-300';
    case 'Potwierdzona':
      return 'bg-accent-300';
    case 'W realizacji':
      return 'bg-violet-300';
    case 'Gotowa do odbioru':
      return 'bg-emerald-300';
    case 'Anulowana':
      return 'bg-rose-300';
    default:
      return 'bg-stone-400';
  }
};
