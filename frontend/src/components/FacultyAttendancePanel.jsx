'use client';

import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { facultyService } from '@/services/facultyService';

export function FacultyAttendancePanel() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [dailySummary, setDailySummary] = useState([]);
  const [students, setStudents] = useState([]);
  const [markDate, setMarkDate] = useState(new Date().toISOString().slice(0, 10));
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    facultyService.getCourses().then((items) => {
      setCourses(items);
      if (items[0]?._id) {
        setSelectedCourseId(items[0]._id);
      }
    }).catch(() => setError('Unable to load courses'));
  }, []);

  useEffect(() => {
    if (!selectedCourseId) return;

    facultyService.getAttendance(selectedCourseId)
      .then((data) => {
        if (Array.isArray(data)) {
          setAttendanceRows(data);
          setDailySummary([]);
        } else {
          setAttendanceRows(data.records || []);
          setDailySummary(data.daily || []);
        }
      })
      .catch(() => {
        setAttendanceRows([]);
        setDailySummary([]);
        setError('Unable to load attendance rows');
      });
  }, [selectedCourseId]);

  const openModal = async () => {
    if (!selectedCourseId) return;
    try {
      setError('');
      const enrolled = await facultyService.getCourseStudents(selectedCourseId);
      setStudents(
        enrolled.map((student) => ({
          ...student,
          studentId: String(student._id || student.studentId || ''),
          status: 'present'
        }))
      );
      setModalOpen(true);
    } catch {
      setError('Unable to load enrolled students for this course');
    }
  };

  const setStudentStatus = (id, status) => {
    setStudents((prev) => prev.map((student) => (
      student.studentId === id
        ? { ...student, status }
        : student
    )));
  };

  const submitAttendance = async () => {
    try {
      setError('');
      if (!students.length) {
        setError('No students found for this course');
        return;
      }

      console.log('Sending attendance:', students);

      await facultyService.markAttendance({
        courseId: selectedCourseId,
        date: markDate,
        students: students.map((student) => ({
          studentId: student.studentId,
          status: student.status
        }))
      });

      const latest = await facultyService.getAttendance(selectedCourseId);
      if (Array.isArray(latest)) {
        setAttendanceRows(latest);
        setDailySummary([]);
      } else {
        setAttendanceRows(latest.records || []);
        setDailySummary(latest.daily || []);
      }
      setModalOpen(false);
    } catch (apiError) {
      setError(apiError?.response?.data?.message || 'Failed to save attendance');
    }
  };

  const grouped = useMemo(() => {
    if (dailySummary.length) {
      return dailySummary.reduce((acc, item) => {
        acc[new Date(item.date).toLocaleDateString()] = {
          present: item.present,
          total: item.total,
          percentage: item.percentage
        };
        return acc;
      }, {});
    }

    const map = {};
    attendanceRows.forEach((row) => {
      const key = new Date(row.date).toLocaleDateString();
      if (!map[key]) map[key] = { present: 0, total: 0 };
      map[key].total += 1;
      if (row.status === 'present') map[key].present += 1;
    });
    return map;
  }, [attendanceRows, dailySummary]);

  return (
    <section className="space-y-4">
      {error && <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{error}</div>}

      <div className="flex flex-wrap items-center gap-2">
        <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}>
          {courses.map((course) => (
            <option key={course._id} value={course._id}>{course.code} - {course.name}</option>
          ))}
        </select>
        <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={openModal}>
          Mark Attendance
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Object.entries(grouped).map(([day, stat]) => (
          <Card key={day} className="p-5">
            <p className="text-xs text-gray-400">{day}</p>
            <p className="mt-2 text-base font-semibold">Present: {stat.present}/{stat.total}</p>
            <p className="mt-1 text-sm text-gray-400">{stat.percentage ?? Math.round((stat.present / Math.max(stat.total, 1)) * 100)}%</p>
          </Card>
        ))}
      </div>

      <ActionModal open={modalOpen} onClose={() => setModalOpen(false)} title="Mark Attendance">
        <div className="space-y-3">
          <input type="date" className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={markDate} onChange={(e) => setMarkDate(e.target.value)} />
          <div className="space-y-2">
            {students.map((student) => {
              const key = String(student.studentId);
              return (
                <div key={key} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2">
                  <div>
                    <p className="text-sm text-white">{student.name}</p>
                    <p className="text-xs text-gray-400">{student.enrollmentNo}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className={`rounded-lg border px-3 py-1 text-xs ${student.status === 'present' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' : 'border-border bg-muted text-gray-200'}`}
                      onClick={() => setStudentStatus(student.studentId, 'present')}
                    >
                      present
                    </button>
                    <button
                      className={`rounded-lg border px-3 py-1 text-xs ${student.status === 'absent' ? 'border-red-500/40 bg-red-500/10 text-red-300' : 'border-border bg-muted text-gray-200'}`}
                      onClick={() => setStudentStatus(student.studentId, 'absent')}
                    >
                      absent
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={submitAttendance}>
            Save Attendance
          </button>
        </div>
      </ActionModal>
    </section>
  );
}
