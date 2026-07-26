import { getMemberScore, getScoreStatus } from '../../features/kpi/config';
import { teamMembers } from '../../features/kpi/mocks';
import type { TeamMember } from '../../features/kpi/types';
import { SelectableListItem } from '../entity/SelectableListItem';
import { EntityListHeader } from '../entity/EntityListHeader';
import { OperationalState } from '../common/OperationalState';
import { surfaceStyles, textStyles } from '../design/styles';

type KpiTeamListProps = {
  selectedMemberId: string | null;
  onSelect: (memberId: string) => void;
};

export const KpiTeamList = ({
  selectedMemberId,
  onSelect,
}: KpiTeamListProps) => {
  return (
    <article className={surfaceStyles.entityList}>
      <EntityListHeader
        eyebrow="Lista pracownikow"
        title="Oceny miesieczne"
        count={`${teamMembers.length} osoby`}
      />

      <div className="grid gap-2.5 sm:mt-3">
        {teamMembers.length === 0 ? (
          <OperationalState
            variant="empty"
            compact
            title="Brak ocen miesiecznych"
            description="Dodaj oceny zespolu, aby zobaczyc podsumowanie miesiaca."
          />
        ) : (
          teamMembers.map((member) => (
            <TeamMemberListItem
              key={member.id}
              member={member}
              isActive={member.id === selectedMemberId}
              onSelect={() => onSelect(member.id)}
            />
          ))
        )}
      </div>
    </article>
  );
};

const TeamMemberListItem = ({
  member,
  isActive,
  onSelect,
}: {
  member: TeamMember;
  isActive: boolean;
  onSelect: () => void;
}) => {
  const score = getMemberScore(member);
  const status = getScoreStatus(score);

  return (
    <SelectableListItem
      onClick={onSelect}
      isActive={isActive}
      mobileLeading={<KpiStatusDot status={status} />}
      mobileBody={
        <div className="min-w-0">
          <p className={textStyles.entityTitle}>{member.name}</p>
          <p className={textStyles.entityMeta}>{member.role}</p>
        </div>
      }
      mobileTrailing={<KpiListScore score={score} />}
      desktopLeading={<KpiStatusDot status={status} />}
      desktopBody={
        <div className="min-w-0">
          <p className={textStyles.entityTitle}>{member.name}</p>
          <p className={textStyles.entityMeta}>{member.role}</p>
        </div>
      }
      desktopTrailing={
        <div className="grid justify-items-end gap-1">
          <p className="truncate text-xs text-stone-600">{score} / 100</p>
          <p
            className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${status.chipClassName} ${status.textClassName}`}
          >
            {status.label}
          </p>
        </div>
      }
    />
  );
};

const KpiStatusDot = ({
  status,
}: {
  status: ReturnType<typeof getScoreStatus>;
}) => {
  return (
    <div
      className={`h-2.5 w-2.5 shrink-0 rounded-full ${status.dotClassName}`}
      aria-hidden="true"
    />
  );
};

const KpiListScore = ({ score }: { score: number }) => {
  return <p className="truncate text-xs text-stone-600">{score} pkt</p>;
};
