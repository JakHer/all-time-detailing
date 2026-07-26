import { NavigationRow } from './NavigationRow';

type DetailLinkRowProps = {
  label: string;
  description?: string;
  onClick: () => void;
};

export const DetailLinkRow = ({
  label,
  description,
  onClick,
}: DetailLinkRowProps) => {
  return (
    <NavigationRow onClick={onClick} title={label} description={description} />
  );
};
