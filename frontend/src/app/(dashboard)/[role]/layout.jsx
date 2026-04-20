import { RoleGuard } from '@/components/RoleGuard';

export default async function RoleLayout({ children, params }) {
  const { role } = await params;

  return (
    <RoleGuard roles={['student', 'faculty', 'admin', 'superadmin']}>
      <div key={role}>{children}</div>
    </RoleGuard>
  );
}
