import { PageIntro } from '../components/common/PageIntro';
import { DashboardHero } from '../components/dashboard/DashboardHero';
import { HighlightsColumn } from '../components/dashboard/HighlightsColumn';
import { LiveQueueSection } from '../components/dashboard/LiveQueueSection';
import { MobilePageHeader } from '../components/common/MobilePageHeader';
import { useDashboardData } from '../features/dashboard/hooks';

export const DashboardPage = () => {
  const { data, isLoading, isError } = useDashboardData();

  if (isError) {
    return (
      <div className="flex h-[50vh] items-center justify-center text-ink">
        Wystapil blad podczas ladowania pulpitu.
      </div>
    );
  }

  return (
    <>
      <div className="hidden sm:block">
        <PageIntro
          eyebrow="Pulpit glowny"
          title="Przeglad dnia"
          summary={data?.metrics[0]}
        />
      </div>

      <MobilePageHeader
        eyebrow="Pulpit glowny"
        title="Przeglad dnia"
        chips={
          data?.metrics
            ?.slice(0, 2)
            .map((metric) => `${metric.value} ${metric.label}`) ?? []
        }
      />

      <DashboardHero />

      <section className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(340px,0.85fr)]">
        <LiveQueueSection queue={data?.queue} isLoading={isLoading} />

        <HighlightsColumn
          featuredServices={data?.featuredServices}
          isLoading={isLoading}
        />
      </section>
    </>
  );
};
