'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { adminService } from '@/services/adminService';
import { useAuth } from '@/hooks/useAuth';
import { isAdminLikeRole } from '@/utils/rbac';

export function AdminUserManagementPanel({ title = 'User Access Control', initialRoleFilter = '' }) {
  const { user } = useAuth();
  const router = useRouter();
  const departmentOptions = ['MCA', 'BCA', 'BTech', 'MBA', 'Computer Science'];
  const semesterOptions = [1, 2, 3, 4, 5, 6];

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState(initialRoleFilter);
  const [users, setUsers] = useState([]);
  const [permissionMatrix, setPermissionMatrix] = useState({});
  const [activeUser, setActiveUser] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [rolePayload, setRolePayload] = useState({ role: 'student', permissions: [] });
  const [createPayload, setCreatePayload] = useState({
    name: '',
    email: '',
    password: '',
    department: 'MCA',
    semester: 1
  });
  const [createMessage, setCreateMessage] = useState('');
  const canAccessAdmin = isAdminLikeRole(user?.role);

  const load = async () => {
    const normalizedRole = roleFilter ? String(roleFilter).toLowerCase() : undefined;
    const data = await adminService.getUsers({ search: query, role: normalizedRole });
    setUsers(data);
  };

  useEffect(() => {
    if (!canAccessAdmin) {
      router.replace('/unauthorized');
      return;
    }

    load().catch(() => setUsers([]));
    adminService.getPermissionMatrix().then(setPermissionMatrix).catch(() => setPermissionMatrix({}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canAccessAdmin, router]);

  useEffect(() => {
    if (!canAccessAdmin) return;

    const id = setTimeout(() => {
      load().catch(() => setUsers([]));
    }, 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, roleFilter, canAccessAdmin]);

  if (!canAccessAdmin) {
    return (
      <Card className="p-5">
        <p className="text-sm text-red-300">Unauthorized</p>
      </Card>
    );
  }

  const openUser = (user) => {
    setActiveUser(user);
    setRolePayload({ role: user.role, permissions: user.permissions || [] });
    setModalOpen(true);
  };

  const rolePermissions = useMemo(() => permissionMatrix[rolePayload.role] || [], [permissionMatrix, rolePayload.role]);

  const togglePermission = (permission) => {
    setRolePayload((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permission)
        ? prev.permissions.filter((item) => item !== permission)
        : [...prev.permissions, permission]
    }));
  };

  const save = async () => {
    if (!activeUser?._id) return;
    await adminService.updateUserRolePermissions(activeUser._id, rolePayload);
    await load();
    setModalOpen(false);
  };

  const createStudent = async () => {
    setCreateMessage('');
    try {
      await adminService.createStudent(createPayload);
      setCreateMessage('Student created successfully');
      setCreatePayload({
        name: '',
        email: '',
        password: '',
        department: 'MCA',
        semester: 1
      });
      await load();
    } catch (error) {
      setCreateMessage(error?.response?.data?.message || 'Failed to create student');
    }
  };

  return (
    <section className="space-y-4">
      {initialRoleFilter === 'student' && (
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-white">Create Student</h3>
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Name" value={createPayload.name} onChange={(e) => setCreatePayload((prev) => ({ ...prev, name: e.target.value }))} />
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Email" value={createPayload.email} onChange={(e) => setCreatePayload((prev) => ({ ...prev, email: e.target.value }))} />
            <input type="password" className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Password" value={createPayload.password} onChange={(e) => setCreatePayload((prev) => ({ ...prev, password: e.target.value }))} />
            <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={createPayload.department} onChange={(e) => setCreatePayload((prev) => ({ ...prev, department: e.target.value }))}>
              {departmentOptions.map((department) => (
                <option key={department} value={department}>{department}</option>
              ))}
            </select>
            <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={createPayload.semester} onChange={(e) => setCreatePayload((prev) => ({ ...prev, semester: Number(e.target.value) }))}>
              {semesterOptions.map((semester) => (
                <option key={semester} value={semester}>Semester {semester}</option>
              ))}
            </select>
          </div>
          <div className="mt-3 flex items-center gap-3">
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={createStudent}>
              Create Student
            </button>
            <p className="text-xs text-gray-400">{createMessage}</p>
          </div>
        </Card>
      )}

      <Card className="p-5">
        <div className="grid grid-cols-1 gap-2 md:grid-cols-4">
          <input
            className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm md:col-span-3"
            placeholder="Search users..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
          </select>
        </div>

        <div className="mt-4 space-y-2">
          {users.map((user) => (
            <div key={user._id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
              <div>
                <p className="text-white">{user.name}</p>
                <p className="text-xs text-gray-400">{user.email} • {user.department || 'N/A'}</p>
              </div>
              <button className="rounded-lg border border-border bg-muted px-3 py-1 text-xs text-gray-200" onClick={() => openUser(user)}>
                Manage
              </button>
            </div>
          ))}

          {users.length === 0 && <p className="text-sm text-gray-400">No Data Available</p>}
        </div>
      </Card>

      <ActionModal open={modalOpen} onClose={() => setModalOpen(false)} title={title}>
        <div className="space-y-3">
          <select
            className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
            value={rolePayload.role}
            onChange={(e) => setRolePayload((prev) => ({ ...prev, role: e.target.value, permissions: permissionMatrix[e.target.value] || [] }))}
          >
            <option value="student">Student</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admin</option>
          </select>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {rolePermissions.map((permission) => (
              <button
                key={permission}
                className={`rounded-lg border px-3 py-2 text-xs ${rolePayload.permissions.includes(permission) ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300' : 'border-white/10 bg-[#0b152a] text-gray-300'}`}
                onClick={() => togglePermission(permission)}
              >
                {permission}
              </button>
            ))}
          </div>

          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={save}>
            Save Access
          </button>
        </div>
      </ActionModal>
    </section>
  );
}
