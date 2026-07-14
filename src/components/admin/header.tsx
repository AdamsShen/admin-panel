interface AdminHeaderProps {
  email: string | undefined;
}

export function AdminHeader({ email }: AdminHeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-neutral-800 bg-neutral-950 px-6">
      <span className="text-sm text-neutral-400">ComicPilot Admin</span>
      <span className="text-xs text-neutral-500">{email}</span>
    </header>
  );
}
