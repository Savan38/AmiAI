'use client';

import { useState } from 'react';
import Link from 'next/link';

import { authService } from '@/services/authService';

export default function RegisterPage() {
  const departmentOptions = ['MCA', 'BCA', 'BTech', 'MBA', 'Computer Science'];
  const semesterOptions = [1, 2, 3, 4, 5, 6];

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    department: 'MCA',
    semester: 1
  });
  const [message, setMessage] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    try {
      await authService.register(form);
      setMessage('Registration successful. Please login.');
    } catch {
      setMessage('Registration failed. Please verify details.');
    }
  };

  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="w-full max-w-lg space-y-3 rounded-xl border border-border bg-card p-6">
        <h1 className="text-2xl font-display font-bold">Student Signup</h1>
        <input className="h-11 w-full rounded border border-border bg-background px-3" placeholder="Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="h-11 w-full rounded border border-border bg-background px-3" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input type="password" className="h-11 w-full rounded border border-border bg-background px-3" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <select className="h-11 w-full rounded border border-border bg-background px-3" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
          {departmentOptions.map((department) => (
            <option key={department} value={department}>{department}</option>
          ))}
        </select>
        <select className="h-11 w-full rounded border border-border bg-background px-3" value={form.semester} onChange={(e) => setForm({ ...form, semester: Number(e.target.value) })}>
          {semesterOptions.map((semester) => (
            <option key={semester} value={semester}>Semester {semester}</option>
          ))}
        </select>
        <button className="h-11 w-full rounded bg-primary font-semibold text-black">Register</button>
        <p className="text-sm text-gray-300">{message}</p>
        <Link href="/auth/login" className="text-sm text-primary">Go to login</Link>
      </form>
    </div>
  );
}
