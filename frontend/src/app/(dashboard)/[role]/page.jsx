import { redirect } from 'next/navigation';

export default async function RoleHome({ params }) {
  const { role } = await params;
  redirect(`/${role}/dashboard`);
}
