'use client';

import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { DateTimePicker } from '@/components/ui/DateTimePicker';
import { facultyService } from '@/services/facultyService';

const emptyPayload = { examId: '', title: '', date: '', duration: '120', room: '', courseId: '' };

export function FacultyExamsPanel() {
  const [courses, setCourses] = useState([]);
  const [exams, setExams] = useState([]);
  const [payload, setPayload] = useState(emptyPayload);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    facultyService.getCourses().then((items) => {
      setCourses(items);
      if (items[0]?._id) {
        setPayload((prev) => ({ ...prev, courseId: items[0]._id }));
      }
    }).catch(() => {});
  }, []);

  const loadExams = async () => {
    const data = await facultyService.getExams();
    setExams(data);
  };

  useEffect(() => {
    if (!courses.length) return;
    loadExams().catch(() => setExams([]));
  }, [courses]);

  const saveExam = async () => {
    const datePayload = payload.date;

    if (payload.examId) {
      await facultyService.updateExam({
        examId: payload.examId,
        title: payload.title,
        date: datePayload,
        duration: Number(payload.duration),
        room: payload.room
      });
    } else {
      await facultyService.createExam({
        courseId: payload.courseId,
        title: payload.title,
        date: datePayload,
        duration: Number(payload.duration),
        room: payload.room,
        maxMarks: 100
      });
    }

    await loadExams();
    setPayload((prev) => ({ ...emptyPayload, courseId: prev.courseId || courses[0]?._id || '' }));
    setModalOpen(false);
  };

  const editExam = (exam) => {
    setPayload({
      examId: exam._id,
      title: exam.name,
      date: exam.date,
      duration: String(exam.durationMinutes),
      room: exam.room,
      courseId: String(exam.courseId)
    });
    setModalOpen(true);
  };

  const removeExam = async (examId) => {
    await facultyService.deleteExam(examId);
    await loadExams();
  };

  const courseById = useMemo(() => {
    const map = {};
    courses.forEach((course) => {
      map[String(course._id)] = course;
    });
    return map;
  }, [courses]);

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-end">
        <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={() => setModalOpen(true)}>
          Create Exam
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {exams.map((exam) => (
          <Card key={exam._id} className="p-5">
            <p className="text-xs text-gray-400">{courseById[String(exam.courseId)]?.code || 'Course'}</p>
            <h3 className="mt-2 text-base font-semibold text-white">{exam.name}</h3>
            <p className="mt-1 text-sm text-gray-400">{new Date(exam.date).toLocaleString()}</p>
            <p className="mt-1 text-sm text-gray-400">Room: {exam.room}</p>

            <div className="mt-3 flex gap-2">
              <button className="rounded-lg border border-border bg-muted px-3 py-1 text-xs text-gray-200" onClick={() => editExam(exam)}>
                Edit
              </button>
              <button className="rounded-lg border border-red-400/30 px-3 py-1 text-xs text-red-300" onClick={() => removeExam(exam._id)}>
                Delete
              </button>
            </div>
          </Card>
        ))}
      </div>

      <ActionModal open={modalOpen} onClose={() => setModalOpen(false)} title={payload.examId ? 'Edit Exam' : 'Create Exam'}>
        <div className="space-y-3">
          <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={payload.courseId} onChange={(e) => setPayload((prev) => ({ ...prev, courseId: e.target.value }))}>
            {courses.map((course) => (
              <option key={course._id} value={course._id}>{course.code} - {course.name}</option>
            ))}
          </select>
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Title" value={payload.title} onChange={(e) => setPayload((prev) => ({ ...prev, title: e.target.value }))} />
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <DateTimePicker
              startDate={payload.date ? new Date(payload.date) : null}
              placeholder="Select exam date and time"
              onChange={({ startDate }) => setPayload((prev) => ({ ...prev, date: startDate ? startDate.toISOString() : '' }))}
            />
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Duration" value={payload.duration} onChange={(e) => setPayload((prev) => ({ ...prev, duration: e.target.value }))} />
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Room" value={payload.room} onChange={(e) => setPayload((prev) => ({ ...prev, room: e.target.value }))} />
          </div>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={saveExam}>
            {payload.examId ? 'Update Exam' : 'Create Exam'}
          </button>
        </div>
      </ActionModal>
    </section>
  );
}
