import { textStyles } from '../design/styles';

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  descriptionClassName?: string;
  heading?: 'h2' | 'h3';
  variant?: 'default' | 'card';
};

export const SectionHeader = ({
  eyebrow,
  title,
  description,
  descriptionClassName = '',
  heading: Heading = 'h3',
  variant = 'default',
}: SectionHeaderProps) => {
  const titleClassName =
    variant === 'card'
      ? 'text-2xl font-semibold tracking-[-0.04em] text-white sm:text-3xl'
      : textStyles.sectionTitle;

  return (
    <div>
      {eyebrow ? <p className={textStyles.sectionEyebrow}>{eyebrow}</p> : null}
      <Heading
        className={
          eyebrow ? titleClassName : titleClassName.replace('mt-2 ', '')
        }
      >
        {title}
      </Heading>
      {description ? (
        <p
          className={`${textStyles.sectionDescription} ${descriptionClassName}`.trim()}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
};
