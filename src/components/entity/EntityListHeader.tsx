import { layoutStyles, textStyles } from '../design/styles';

type EntityListHeaderProps = {
  eyebrow: string;
  title: string;
  count: string;
};

export const EntityListHeader = ({
  eyebrow,
  title,
  count,
}: EntityListHeaderProps) => {
  return (
    <>
      <div className={layoutStyles.listHeaderDesktop}>
        <div>
          <p className={textStyles.eyebrowAccent}>{eyebrow}</p>
          <h3 className={textStyles.listTitle}>{title}</h3>
        </div>
        <div className={textStyles.listCount}>{count}</div>
      </div>

      <div className={layoutStyles.listHeaderMobile}>
        <p className={textStyles.eyebrowMuted}>{eyebrow}</p>
        <div className={textStyles.listCount}>{count}</div>
      </div>
    </>
  );
};
