import { useEffect, useMemo, useState } from 'react';
import { BriefcaseBusiness, CalendarDays, IndianRupee } from 'lucide-react';

import { adminService } from '@/services/adminService';
import { placementService } from '@/services/placementService';
import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { DatePicker } from '@/components/ui/DatePicker';
import { useAuth } from '@/hooks/useAuth';

const placementsData = [
  {
    company: 'TCS',
    role: 'Software Developer',
    package: '7.5 LPA',
    date: '28 Apr 2026',
    status: 'upcoming'
  },
  {
    company: 'Infosys',
    role: 'Systems Engineer',
    package: '6.5 LPA',
    date: '5 May 2026',
    status: 'upcoming'
  },
  {
    company: 'Wipro',
    role: 'Project Engineer',
    package: '6.0 LPA',
    date: '12 May 2026',
    status: 'upcoming'
  },
  {
    company: 'Google',
    role: 'SDE Intern',
    package: '12 LPA',
    date: '15 Mar 2026',
    status: 'completed'
  },
  {
    company: 'Microsoft',
    role: 'SDE',
    package: '18 LPA',
    date: '20 Mar 2026',
    status: 'completed'
  }
];

const statusStyles = {
  upcoming: 'bg-[#073a44] text-[#2fd9d2] border border-[#2fd9d2]/30',
  completed: 'bg-[#182338] text-[#7f8ea8] border border-white/10'
};

const toDateInputValue = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

export function PlacementsBoard({ role }) {
  const { user } = useAuth();
  const [items, setItems] = useState(placementsData);
  const [modalOpen, setModalOpen] = useState(false);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [trackingPlacement, setTrackingPlacement] = useState(null);
  const [payload, setPayload] = useState({ _id: '', company: '', role: '', package: '', date: '', status: 'upcoming', offerCount: 0 });
  const [busyPlacementId, setBusyPlacementId] = useState('');

  const resolvedRole = useMemo(() => user?.role || role, [user?.role, role]);
  const isStudent = resolvedRole === 'student';
  const isAdminRole = resolvedRole === 'admin' || resolvedRole === 'superadmin';
  const canTrackApplications = resolvedRole === 'faculty' || resolvedRole === 'admin' || resolvedRole === 'superadmin';

  const refreshPlacements = async () => {
    const data = await placementService.getPlacements();
    if (!data.length) {
      setItems([]);
      return;
    }

    setItems(data.map((item) => ({
      _id: item._id,
      company: item.company,
      role: item.role,
      package: `${item.packageLpa} LPA`,
      date: new Date(item.driveDate).toLocaleDateString(),
      driveDateRaw: item.driveDate,
      status: item.status,
      offerCount: item.offerCount || 0,
      isApplied: Boolean(item.isApplied)
    })));
  };

  useEffect(() => {
    refreshPlacements().catch(() => {});
  }, [resolvedRole]);

  const openModal = (item) => {
    if (item) {
      setPayload({
        _id: item._id,
        company: item.company,
        role: item.role,
        package: String(item.package).replace(' LPA', ''),
        date: toDateInputValue(item.driveDateRaw || item.date),
        status: item.status,
        offerCount: item.offerCount || 0
      });
    } else {
      setPayload({ _id: '', company: '', role: '', package: '', date: '', status: 'upcoming', offerCount: 0 });
    }
    setModalOpen(true);
  };

  const savePlacement = async () => {
    const body = {
      company: payload.company,
      role: payload.role,
      packageLpa: Number(payload.package),
      driveDate: payload.date,
      status: payload.status,
      offerCount: Number(payload.offerCount) || 0
    };

    if (payload._id) {
      await adminService.updatePlacement(payload._id, body);
    } else {
      await adminService.createPlacement(body);
    }

    await refreshPlacements();
    setModalOpen(false);
  };

  const removePlacement = async (id) => {
    await adminService.deletePlacement(id);
    setItems((prev) => prev.filter((item) => item._id !== id));
  };

  const applyToPlacement = async (id) => {
    if (!id || !isStudent) return;
    setBusyPlacementId(id);
    try {
      await placementService.applyToPlacement(id);
      await refreshPlacements();
    } finally {
      setBusyPlacementId('');
    }
  };

  const viewApplications = async (placement) => {
    if (!placement?._id || !canTrackApplications) return;
    setBusyPlacementId(placement._id);
    try {
      const data = await placementService.getPlacementApplications(placement._id);
      setTrackingPlacement(placement);
      setTrackingData(data);
      setTrackingOpen(true);
    } finally {
      setBusyPlacementId('');
    }
  };

  return (
    <section className="space-y-4">
      {isAdminRole && (
        <div className="flex justify-end">
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => openModal(null)}>
            Add Company
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item, index) => (
        <Card key={`${item.company}-${index}`} className="flex flex-col justify-between p-5">
          <div>
            <div className="flex items-start justify-between">
              <h3 className="text-3xl font-semibold leading-none text-white">{item.company}</h3>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[item.status]}`}
              >
                {item.status}
              </span>
            </div>

            <div className="mt-5 space-y-2 text-sm text-[#7f8ea8]">
              <p className="flex items-center gap-2">
                <BriefcaseBusiness className="h-4 w-4" />
                <span>{item.role}</span>
              </p>
              <p className="flex items-center gap-2">
                <IndianRupee className="h-4 w-4" />
                <span>{item.package}</span>
              </p>
              <p className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4" />
                <span>{item.date}</span>
              </p>
              {isAdminRole && <p className="text-xs text-gray-400">Offers: {item.offerCount || 0}</p>}
            </div>
          </div>

          {item.status === 'upcoming' && isStudent && !item.isApplied && (
            <button
              className="mt-5 h-10 w-full rounded-xl bg-[#31d6cb] text-sm font-medium text-[#022125] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={busyPlacementId === item._id}
              onClick={() => applyToPlacement(item._id)}
            >
              {busyPlacementId === item._id ? 'Registering...' : 'Register Now'}
            </button>
          )}

          {item.status === 'upcoming' && isStudent && item.isApplied && (
            <button className="mt-5 h-10 w-full cursor-not-allowed rounded-xl border border-emerald-400/40 bg-emerald-400/15 text-sm font-medium text-emerald-300" disabled>
              Applied
            </button>
          )}

          {item.status === 'upcoming' && canTrackApplications && (
            <button
              className="mt-5 h-10 w-full rounded-xl border border-cyan-400/40 bg-cyan-500/10 text-sm font-medium text-cyan-200 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={busyPlacementId === item._id}
              onClick={() => viewApplications(item)}
            >
              {busyPlacementId === item._id ? 'Loading...' : 'View Applications'}
            </button>
          )}

          {isAdminRole && item._id && (
            <div className="mt-3 flex gap-2">
              <button className="rounded-lg border border-border bg-muted px-3 py-1 text-xs text-gray-200" onClick={() => openModal(item)}>
                Edit
              </button>
              <button className="rounded-lg border border-red-400/30 px-3 py-1 text-xs text-red-300" onClick={() => removePlacement(item._id)}>
                Delete
              </button>
            </div>
          )}
        </Card>
      ))}
      </div>

      <ActionModal open={modalOpen} onClose={() => setModalOpen(false)} title="Placement">
        <div className="space-y-3">
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Company" value={payload.company} onChange={(e) => setPayload((prev) => ({ ...prev, company: e.target.value }))} />
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Role" value={payload.role} onChange={(e) => setPayload((prev) => ({ ...prev, role: e.target.value }))} />
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Package (LPA)" value={payload.package} onChange={(e) => setPayload((prev) => ({ ...prev, package: e.target.value }))} />
            <DatePicker value={payload.date} onChange={(date) => setPayload((prev) => ({ ...prev, date }))} placeholder="Drive Date" />
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Offer Count" value={payload.offerCount} onChange={(e) => setPayload((prev) => ({ ...prev, offerCount: e.target.value }))} />
          </div>
          <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={payload.status} onChange={(e) => setPayload((prev) => ({ ...prev, status: e.target.value }))}>
            <option value="upcoming">Upcoming</option>
            <option value="completed">Completed</option>
          </select>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={savePlacement}>
            Save
          </button>
        </div>
      </ActionModal>

      <ActionModal open={trackingOpen} onClose={() => setTrackingOpen(false)} title={trackingPlacement ? `${trackingPlacement.company} Applications` : 'Applications'}>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-200">
              Applied Students: {trackingData?.applied?.length || 0}
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-amber-200">
              Not Applied Students: {trackingData?.notApplied?.length || 0}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 p-3">
            <h4 className="mb-2 text-sm font-semibold text-white">Applied Students</h4>
            <div className="max-h-40 overflow-auto text-xs text-gray-300">
              {(trackingData?.applied || []).length ? (
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="pb-1">Name</th>
                      <th className="pb-1">Email</th>
                      <th className="pb-1">Applied At</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(trackingData?.applied || []).map((row) => (
                      <tr key={row._id} className="border-t border-white/5">
                        <td className="py-1">{row.student?.name || row.student?.userId?.name || '-'}</td>
                        <td className="py-1">{row.student?.userId?.email || '-'}</td>
                        <td className="py-1">{row.appliedAt ? new Date(row.appliedAt).toLocaleString() : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>No students have applied yet.</p>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-white/10 p-3">
            <h4 className="mb-2 text-sm font-semibold text-white">Not Applied Students</h4>
            <div className="max-h-40 overflow-auto text-xs text-gray-300">
              {(trackingData?.notApplied || []).length ? (
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="text-left text-gray-400">
                      <th className="pb-1">Name</th>
                      <th className="pb-1">Email</th>
                      <th className="pb-1">Enrollment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(trackingData?.notApplied || []).map((row) => (
                      <tr key={row._id} className="border-t border-white/5">
                        <td className="py-1">{row.name || row.userId?.name || '-'}</td>
                        <td className="py-1">{row.userId?.email || '-'}</td>
                        <td className="py-1">{row.enrollmentNo || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p>All students have applied.</p>
              )}
            </div>
          </div>
        </div>
      </ActionModal>
    </section>
  );
}
