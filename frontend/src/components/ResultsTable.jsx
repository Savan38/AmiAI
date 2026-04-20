'use client';

import { useEffect, useMemo, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { facultyService } from '@/services/facultyService';
import { studentService } from '@/services/studentService';

const getGradeClassName = (grade) => {
  if (/^A[+-]?$/.test(grade)) {
    return 'text-green-400';
  }

  if (/^B\+?$/.test(grade)) {
    return 'text-cyan-400';
  }

  return 'text-yellow-400';
};

export function ResultsTable({ role }) {
  const [courseOptions, setCourseOptions] = useState([]);
  const [studentOptions, setStudentOptions] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [resultModalOpen, setResultModalOpen] = useState(false);
  const [resultPayload, setResultPayload] = useState({ studentId: '', examType: '', marksObtained: '', totalMarks: '' });
  const [resultMode, setResultMode] = useState('create');
  const [editingResultId, setEditingResultId] = useState('');
  const [results, setResults] = useState([]);
  const [actionError, setActionError] = useState('');

  const canManageResults = role === 'faculty' || role === 'admin' || role === 'superadmin';

  const loadResults = async (courseId = '') => {
    if (canManageResults) {
      const data = await facultyService.getResults(courseId ? { courseId } : {});
      setResults(data);
      return;
    }

    const data = await studentService.getResults();
    setResults(data);
  };

  useEffect(() => {
    if (!canManageResults) {
      loadResults().catch(() => setResults([]));
      return;
    }

    facultyService
      .getCourses()
      .then((courses) => {
        setCourseOptions(courses);
        if (courses[0]?._id) {
          setSelectedCourseId(courses[0]._id);
        }
      })
      .catch(() => {
        setCourseOptions([]);
      });
  }, [canManageResults]);

  useEffect(() => {
    if (!canManageResults || !selectedCourseId) return;

    loadResults().catch(() => setResults([]));

    facultyService
      .getCourseStudents(selectedCourseId)
      .then((students) => {
        setStudentOptions(students);
        if (students[0]?.studentId) {
          setResultPayload((prev) => ({
            ...prev,
            studentId: prev.studentId || String(students[0].studentId)
          }));
        }
      })
      .catch(async () => {
        try {
          const allStudents = await facultyService.getStudents();
          setStudentOptions(allStudents);
        } catch {
          setStudentOptions([]);
        }
      });
  }, [canManageResults, selectedCourseId]);

  const rows = useMemo(() => {
    const grouped = {};
    results.forEach((item) => {
      const course = item.course || item.courseId;
      const courseKey = String(course?._id || item.course || item.courseId || 'unknown');
      const subjectName = [course?.code, course?.name || course?.title].filter(Boolean).join(' - ') || 'Unknown Course';

      if (!grouped[courseKey]) {
        grouped[courseKey] = { subject: subjectName, exams: [] };
      }

      const student = item.student || item.studentId;
      grouped[courseKey].exams.push({
        _id: item._id,
        studentId: String(student?._id || item.student || item.studentId || ''),
        courseId: String(course?._id || item.course || item.courseId || ''),
        studentName: student?.userId?.name || student?.name || 'Student',
        enrollmentNo: student?.enrollmentNo || '-',
        name: item.examType,
        obtained: item.marksObtained ?? item.obtainedMarks ?? item.marks ?? 0,
        total: item.totalMarks ?? 100,
        percentage: item.percentage ?? 0,
        grade: item.grade || 'N/A'
      });
    });

    return Object.values(grouped);
  }, [results]);

  const saveResult = async () => {
    if (!selectedCourseId || !resultPayload.studentId || !resultPayload.examType) return;

    const payload = {
      studentId: resultPayload.studentId,
      courseId: selectedCourseId,
      examType: resultPayload.examType,
      marksObtained: Number(resultPayload.marksObtained),
      totalMarks: Number(resultPayload.totalMarks)
    };

    try {
      setActionError('');
      if (resultMode === 'update' && editingResultId) {
        await facultyService.updateResult(editingResultId, payload);
      } else {
        await facultyService.createResult(payload);
      }

      await loadResults();
      setResultPayload((prev) => ({ ...prev, examType: '', marksObtained: '', totalMarks: '' }));
      setResultMode('create');
      setEditingResultId('');
      setResultModalOpen(false);
    } catch (error) {
      setActionError(error?.response?.data?.message || 'Failed to save result');
    }
  };

  const onEditResult = (result) => {
    setSelectedCourseId(String(result.courseId));
    setResultPayload({
      studentId: String(result.studentId),
      examType: result.name,
      marksObtained: String(result.obtained),
      totalMarks: String(result.total)
    });
    setResultMode('update');
    setEditingResultId(String(result._id));
    setResultModalOpen(true);
  };

  const onDeleteResult = async (resultId) => {
    try {
      setActionError('');
      await facultyService.deleteResult(resultId);
      await loadResults();
    } catch (error) {
      setActionError(error?.response?.data?.message || 'Failed to delete result');
    }
  };

  const onCourseChange = (courseId) => {
    setSelectedCourseId(courseId);
    setResultPayload((prev) => ({ ...prev, studentId: '' }));
  };

  const modalTitle = resultMode === 'update' ? 'Update Result' : 'Add Result';

  return (
    <section className="space-y-4">
      {canManageResults && (
        <div className="flex items-center justify-end">
          <button
            className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200"
            onClick={() => {
              setResultMode('create');
              setEditingResultId('');
              setResultPayload((prev) => ({ ...prev, examType: '', marksObtained: '', totalMarks: '' }));
              setResultModalOpen(true);
            }}
          >
            Add Result
          </button>
        </div>
      )}

      {!rows.length && <Card className="p-5 text-sm text-gray-300">No results found.</Card>}

      {rows.map((subject) => (
        <Card key={subject.subject} className="p-5">
          <h3 className="mb-3 text-sm font-semibold">{subject.subject}</h3>

          <div className={`mb-2 grid ${canManageResults ? 'grid-cols-8' : 'grid-cols-5'} text-xs text-gray-400`}>
            {canManageResults && <span>Student</span>}
            {canManageResults && <span>Enroll No.</span>}
            <span>Exam</span>
            <span>Obtained</span>
            <span>Total</span>
            <span>%</span>
            <span>Grade</span>
            {canManageResults && <span>Actions</span>}
          </div>

          <div className="mb-2 border-t border-white/10" />

          {subject.exams.map((exam) => (
            <div key={exam._id} className={`grid ${canManageResults ? 'grid-cols-8' : 'grid-cols-5'} items-center py-2 text-sm`}>
              {canManageResults && <span>{exam.studentName}</span>}
              {canManageResults && <span>{exam.enrollmentNo}</span>}
              <span>{exam.name}</span>
              <span>{exam.obtained}</span>
              <span>{exam.total}</span>
              <span>{exam.percentage}%</span>
              <span className={`font-medium ${getGradeClassName(exam.grade)}`}>{exam.grade}</span>
              {canManageResults && (
                <span className="flex gap-2">
                  <button
                    className="rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] text-gray-200 transition-colors hover:bg-white/5"
                    onClick={() => onEditResult(exam)}
                  >
                    Edit
                  </button>
                  <button
                    className="rounded border border-red-500/40 bg-red-500/10 px-1.5 py-0.5 text-[10px] text-red-300 transition-colors hover:bg-red-500/20"
                    onClick={() => onDeleteResult(exam._id)}
                  >
                    Delete
                  </button>
                </span>
              )}
            </div>
          ))}
        </Card>
      ))}

      <ActionModal open={resultModalOpen} onClose={() => setResultModalOpen(false)} title={modalTitle}>
        <div className="space-y-3">
          <select
            className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
            value={selectedCourseId}
            onChange={(e) => onCourseChange(e.target.value)}
          >
            {courseOptions.map((course) => (
              <option key={course._id} value={course._id}>
                {course.code} - {course.name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <select
              className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
              value={resultPayload.studentId}
              onChange={(e) => setResultPayload((prev) => ({ ...prev, studentId: e.target.value }))}
            >
              <option value="">Select Student</option>
              {studentOptions.map((student) => (
                <option key={student.studentId} value={student.studentId}>
                  {student.name} ({student.enrollmentNo || 'NA'})
                </option>
              ))}
            </select>

            <input
              className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
              placeholder="Exam Type"
              value={resultPayload.examType}
              onChange={(e) => setResultPayload((prev) => ({ ...prev, examType: e.target.value }))}
            />
            <input
              className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
              placeholder="Marks Obtained"
              value={resultPayload.marksObtained}
              onChange={(e) => setResultPayload((prev) => ({ ...prev, marksObtained: e.target.value }))}
            />
            <input
              className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
              placeholder="Total Marks"
              value={resultPayload.totalMarks}
              onChange={(e) => setResultPayload((prev) => ({ ...prev, totalMarks: e.target.value }))}
            />
          </div>

          <button
            className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200 transition-colors hover:bg-white/5"
            onClick={saveResult}
          >
            {resultMode === 'update' ? 'Update Result' : 'Save Result'}
          </button>
          {actionError && <p className="text-xs text-red-300">{actionError}</p>}
        </div>
      </ActionModal>
    </section>
  );
}
