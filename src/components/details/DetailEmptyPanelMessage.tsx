export const DetailEmptyPanelMessage = ({ message }: { message: string }) => {
  return (
    <p className="rounded-lg border border-dashed border-ink/8 bg-paper p-4 text-center text-sm text-stone-500">
      {message}
    </p>
  );
};
