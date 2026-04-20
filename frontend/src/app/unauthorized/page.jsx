export default function UnauthorizedPage() {
  return (
    <main className="mx-auto mt-20 max-w-xl rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-center">
      <h1 className="text-2xl font-semibold text-white">Unauthorized</h1>
      <p className="mt-2 text-sm text-red-200">You do not have permission to access this page.</p>
    </main>
  );
}
