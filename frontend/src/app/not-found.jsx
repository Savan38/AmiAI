import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="text-3xl font-bold font-display">Page Not Found</h1>
        <p className="mt-2 text-gray-400">The requested page does not exist or you do not have permission.</p>
        <Link href="/auth/login" className="mt-4 inline-block text-primary">Go to Login</Link>
      </div>
    </div>
  );
}
