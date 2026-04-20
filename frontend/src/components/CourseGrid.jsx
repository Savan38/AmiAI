'use client';

import { useEffect, useState } from 'react';
import { Clock3, GraduationCap, Users } from 'lucide-react';
import { format } from 'date-fns';

import { adminService } from '@/services/adminService';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { ActionModal } from '@/components/ui/ActionModal';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { DateTimePicker } from '@/components/ui/DateTimePicker';
import { facultyService } from '@/services/facultyService';
import { studentService } from '@/services/studentService';

const dayToIndex = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6
};

const scheduleToRange = (value) => {
  const match = String(value || '').trim().match(/^([A-Za-z]{3})\s+(\d{2}:\d{2})-(\d{2}:\d{2})$/);
  if (!match) {
    return { startDate: null, endDate: null };
  }

  const today = new Date();
  const currentDay = today.getDay();
  const targetDay = dayToIndex[match[1]];
  if (targetDay === undefined) {
    return { startDate: null, endDate: null };
  }

  const shift = (targetDay - currentDay + 7) % 7;
  const baseDate = new Date(today);
  baseDate.setDate(today.getDate() + shift);

  const [startHour, startMinute] = match[2].split(':').map(Number);
  const [endHour, endMinute] = match[3].split(':').map(Number);

  const startDate = new Date(baseDate);
  startDate.setHours(startHour, startMinute, 0, 0);

  const endDate = new Date(baseDate);
  endDate.setHours(endHour, endMinute, 0, 0);

  return { startDate, endDate };
};

const rangeToSchedule = (startDate, endDate) => {
  if (!startDate || !endDate) return '';
  return `${format(startDate, 'EEE')} ${format(startDate, 'HH:mm')}-${format(endDate, 'HH:mm')}`;
};

export function CourseGrid({ role }) {
  const departmentOptions = ['MCA', 'BCA', 'BTech', 'MBA', 'Computer Science'];
  const semesterOptions = [1, 2, 3, 4, 5, 6];

  const [courseItems, setCourseItems] = useState([]);
  const [activeCourse, setActiveCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [availableStudents, setAvailableStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [facultyOptions, setFacultyOptions] = useState([]);

  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [materialsModalOpen, setMaterialsModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createError, setCreateError] = useState('');

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [assignmentPayload, setAssignmentPayload] = useState({ title: '', description: '', dueDate: '', file: null });
  const [materialPayload, setMaterialPayload] = useState({ title: '', type: 'document', file: null });
  const [editPayload, setEditPayload] = useState({
    schedule: '',
    room: '',
    title: '',
    code: '',
    department: 'MCA',
    semester: 1,
    facultyId: ''
  });
  const [createPayload, setCreatePayload] = useState({
    code: '',
    title: '',
    department: 'MCA',
    semester: 1,
    credits: 4,
    facultyId: '',
    schedule: '',
    room: ''
  });
  const [editScheduleRange, setEditScheduleRange] = useState({ startDate: null, endDate: null });
  const [createScheduleRange, setCreateScheduleRange] = useState({ startDate: null, endDate: null });

  const canManage = role === 'faculty' || role === 'admin' || role === 'superadmin';
  const isAdminRole = role === 'admin' || role === 'superadmin';

  const openCreate = () => {
    setCreateScheduleRange({ startDate: null, endDate: null });
    setCreateError('');
    setCreateModalOpen(true);
  };

  const loadCourses = async () => {
    const items = role === 'student'
      ? await studentService.getCourses()
      : isAdminRole
        ? await adminService.getCourses()
        : await facultyService.getCourses();

    const mapped = items.map((course) => ({
      _id: course._id,
      code: course.code,
      title: course.title || course.name,
      name: course.name || course.title,
      faculty: course.faculty || course.facultyId?.name || 'Faculty Not Assigned',
      credits: course.credits,
      progress: 0,
      schedule: course.schedule || 'TBA',
      room: course.room || 'TBA',
      department: course.department || 'MCA',
      semester: Number(course.semester) || 1,
      students: course.students || 0,
      facultyId: typeof course.facultyId === 'object' ? String(course.facultyId?._id || '') : String(course.facultyId || '')
    }));
    setCourseItems(mapped);
  };

  useEffect(() => {
    loadCourses().catch(() => {});

    if (isAdminRole) {
      adminService.getUsers({ role: 'faculty' }).then(setFacultyOptions).catch(() => setFacultyOptions([]));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, canManage, isAdminRole]);

  const openStudents = async (course) => {
    setActiveCourse(course);
    setStudentModalOpen(true);
    try {
      const [enrolled, available] = await Promise.all([
        isAdminRole ? adminService.getCourseStudents(course._id) : facultyService.getCourseStudents(course._id),
        isAdminRole ? adminService.getAvailableStudents(course._id) : facultyService.getAvailableStudents(course._id)
      ]);
      setStudents(enrolled);
      setAvailableStudents(available);
      setSelectedStudentId('');
    } catch {
      setStudents([]);
      setAvailableStudents([]);
      setSelectedStudentId('');
    }
  };

  const openAssignments = async (course) => {
    setActiveCourse(course);
    setAssignmentModalOpen(true);
    try {
      const data = await facultyService.getAssignments(course._id);
      setAssignments(data);
    } catch {
      setAssignments([]);
    }
  };

  const openMaterials = async (course) => {
    setActiveCourse(course);
    setMaterialsModalOpen(true);
    try {
      const data = await facultyService.getMaterials(course._id);
      setMaterials(data);
    } catch {
      setMaterials([]);
    }
  };

  const openEdit = (course) => {
    setActiveCourse(course);
    setEditPayload({
      schedule: course.schedule || '',
      room: course.room || '',
      title: course.title || course.name || '',
      code: course.code || '',
      department: course.department || 'MCA',
      semester: Number(course.semester) || 1,
      facultyId: String(course.facultyId || '')
    });
    setEditScheduleRange(scheduleToRange(course.schedule));
    setEditModalOpen(true);
  };

  const addStudent = async () => {
    if (!activeCourse) return;
    if (!selectedStudentId) return;

    if (isAdminRole) {
      await adminService.enrollStudent(activeCourse._id, selectedStudentId);
    } else {
      await facultyService.addStudent(activeCourse._id, { studentId: selectedStudentId });
    }

    const [enrolled, available] = await Promise.all([
      isAdminRole ? adminService.getCourseStudents(activeCourse._id) : facultyService.getCourseStudents(activeCourse._id),
      isAdminRole ? adminService.getAvailableStudents(activeCourse._id) : facultyService.getAvailableStudents(activeCourse._id)
    ]);
    setStudents(enrolled);
    setAvailableStudents(available);
    setSelectedStudentId('');
  };

  const removeStudent = async (studentId) => {
    if (!activeCourse) return;
    if (isAdminRole) {
      await adminService.removeEnrollment(activeCourse._id, studentId);
    } else {
      await facultyService.removeStudent(activeCourse._id, studentId);
    }
    const [enrolled, available] = await Promise.all([
      isAdminRole ? adminService.getCourseStudents(activeCourse._id) : facultyService.getCourseStudents(activeCourse._id),
      isAdminRole ? adminService.getAvailableStudents(activeCourse._id) : facultyService.getAvailableStudents(activeCourse._id)
    ]);
    setStudents(enrolled);
    setAvailableStudents(available);
  };

  const uploadAssignment = async () => {
    if (!activeCourse) return;
    await facultyService.createAssignment({
      courseId: activeCourse._id,
      title: assignmentPayload.title,
      description: assignmentPayload.description,
      dueDate: assignmentPayload.dueDate,
      file: assignmentPayload.file
    });

    const latest = await facultyService.getAssignments(activeCourse._id);
    setAssignments(latest);
    setAssignmentPayload({ title: '', description: '', dueDate: '', file: null });
  };

  const deleteAssignment = async (id) => {
    await facultyService.deleteAssignment(id);
    if (!activeCourse) return;
    const latest = await facultyService.getAssignments(activeCourse._id);
    setAssignments(latest);
  };

  const uploadMaterial = async () => {
    if (!activeCourse) return;

    await facultyService.uploadMaterial({
      courseId: activeCourse._id,
      title: materialPayload.title,
      type: materialPayload.type,
      file: materialPayload.file
    });

    const latest = await facultyService.getMaterials(activeCourse._id);
    setMaterials(latest);
    setMaterialPayload({ title: '', type: 'document', file: null });
  };

  const deleteMaterial = async (id) => {
    await facultyService.deleteMaterial(id);
    if (!activeCourse) return;
    const latest = await facultyService.getMaterials(activeCourse._id);
    setMaterials(latest);
  };

  const saveCourseEdit = async () => {
    if (!activeCourse?._id) return;

    const updated = isAdminRole
      ? await adminService.updateCourse(activeCourse._id, {
          title: editPayload.title,
          name: editPayload.title,
          code: editPayload.code,
          department: editPayload.department,
          semester: Number(editPayload.semester),
          facultyId: editPayload.facultyId || undefined,
          schedule: editPayload.schedule,
          room: editPayload.room
        })
      : await facultyService.updateCourseSchedule(activeCourse._id, editPayload);

    await loadCourses();
    setEditModalOpen(false);
  };

  const createCourse = async () => {
    if (!isAdminRole) return;
    if (!String(createPayload.code || '').trim()) {
      setCreateError('Course code is required.');
      return;
    }

    if (!String(createPayload.title || '').trim()) {
      setCreateError('Course title is required.');
      return;
    }

    setCreateError('');

    try {
      await adminService.createCourse({
        ...createPayload,
        code: String(createPayload.code).trim().toUpperCase(),
        title: String(createPayload.title).trim(),
        credits: Number(createPayload.credits)
      });
      await loadCourses();

      setCreatePayload({ code: '', title: '', department: 'MCA', semester: 1, credits: 4, facultyId: '', schedule: '', room: '' });
      setCreateModalOpen(false);
    } catch (error) {
      setCreateError(error?.response?.data?.message || 'Unable to create course. Please try again.');
    }
  };

  const deleteCourse = async (id) => {
    if (!isAdminRole) return;
    await adminService.deleteCourse(id);
    await loadCourses();
  };

  return (
    <>
      {isAdminRole && (
        <div className="flex justify-end">
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={openCreate}>
            Create Course
          </button>
        </div>
      )}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courseItems.length === 0 && role === 'student' && (
          <Card className="col-span-full w-full p-5">
            <p className="text-sm text-gray-300">You're not enrolled in any courses yet.</p>
          </Card>
        )}

        {courseItems.map((course) => (
          <Card key={course.code} className="w-full min-h-[160px] p-5">
            <div className="flex h-full flex-col gap-3">
              <CardContent className="space-y-3">
                <CardHeader>
                  <Badge className="bg-cyan-900/50 text-cyan-300">{course.code}</Badge>
                  <span className="text-xs text-gray-400">{course.credits} Credits</span>
                </CardHeader>

                <h3 className="text-base font-semibold leading-snug text-white">{course.title || course.name}</h3>

                <div className="space-y-1 text-sm leading-snug text-gray-400">
                  <p className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    {course.faculty}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock3 className="h-4 w-4" />
                    {course.schedule}
                  </p>
                  <p className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    {course.students} students
                  </p>
                </div>
              </CardContent>

              <CardContent className="mt-auto space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span>Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <ProgressBar value={course.progress} />

                {canManage && course._id && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button className="h-9 w-full rounded-lg border border-border bg-muted px-3 text-center text-xs text-gray-200" onClick={() => openEdit(course)}>
                      Edit
                    </button>
                    <button className="h-9 w-full rounded-lg border border-border bg-muted px-3 text-center text-xs text-gray-200" onClick={() => openStudents(course)}>
                      Students
                    </button>
                    <button className="h-9 w-full rounded-lg border border-border bg-muted px-3 text-center text-xs text-gray-200" onClick={() => openAssignments(course)}>
                      Assignments
                    </button>
                    <button className="h-9 w-full rounded-lg border border-border bg-muted px-3 text-center text-xs text-gray-200" onClick={() => openMaterials(course)}>
                      Materials
                    </button>
                    {isAdminRole && (
                      <button className="h-9 w-full rounded-lg border border-red-500 px-3 text-center text-xs text-red-500 transition-colors hover:bg-red-500/10" onClick={() => deleteCourse(course._id)}>
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </CardContent>
            </div>
          </Card>
        ))}
      </section>

      <ActionModal open={studentModalOpen} onClose={() => setStudentModalOpen(false)} title="Manage Students">
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-[1fr_auto]">
            <select
              className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              <option value="">Select registered student</option>
              {availableStudents.map((student) => (
                <option key={student.studentId} value={student.studentId}>
                  {(student.user?.name || student.name)} ({student.enrollmentNo})
                </option>
              ))}
            </select>
            <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={addStudent}>
              Add Student
            </button>
          </div>

          {availableStudents.length === 0 && (
            <p className="text-xs text-gray-400">All registered students are already enrolled in this course.</p>
          )}

          <div className="space-y-2">
            {students.map((student) => (
              <div key={student.studentId} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
                <div>
                  <p className="text-white">{student.user?.name || student.name}</p>
                  <p className="text-xs text-gray-400">{student.enrollmentNo} {(student.user?.email || student.email) ? `• ${student.user?.email || student.email}` : ''}</p>
                </div>
                <button className="rounded-lg border border-red-400/30 px-2 py-1 text-xs text-red-300" onClick={() => removeStudent(student.studentId)}>
                  Remove
                </button>
              </div>
            ))}

            {students.length === 0 && <p className="text-sm text-gray-400">No enrolled students yet.</p>}
          </div>
        </div>
      </ActionModal>

      <ActionModal open={editModalOpen} onClose={() => setEditModalOpen(false)} title="Manage Course">
        <div className="space-y-3">
          {isAdminRole && (
            <>
              <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Course Code" value={editPayload.code} onChange={(e) => setEditPayload((prev) => ({ ...prev, code: e.target.value }))} />
              <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Course Title" value={editPayload.title} onChange={(e) => setEditPayload((prev) => ({ ...prev, title: e.target.value }))} />
              <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={editPayload.department} onChange={(e) => setEditPayload((prev) => ({ ...prev, department: e.target.value }))}>
                {departmentOptions.map((department) => (
                  <option key={department} value={department}>{department}</option>
                ))}
              </select>
              <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={editPayload.semester} onChange={(e) => setEditPayload((prev) => ({ ...prev, semester: Number(e.target.value) }))}>
                {semesterOptions.map((semester) => (
                  <option key={semester} value={semester}>Semester {semester}</option>
                ))}
              </select>
              <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={editPayload.facultyId} onChange={(e) => setEditPayload((prev) => ({ ...prev, facultyId: e.target.value }))}>
                <option value="">Assign Faculty</option>
                {facultyOptions.map((faculty) => (
                  <option key={faculty._id} value={faculty._id}>{faculty.name}</option>
                ))}
              </select>
            </>
          )}
          <DateTimePicker
            selectsRange
            startDate={editScheduleRange.startDate}
            endDate={editScheduleRange.endDate}
            placeholder="Select class start and end"
            onChange={({ startDate, endDate }) => {
              setEditScheduleRange({ startDate, endDate });
              if (!startDate || !endDate) return;
              setEditPayload((prev) => ({ ...prev, schedule: rangeToSchedule(startDate, endDate) }));
            }}
          />
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Room" value={editPayload.room} onChange={(e) => setEditPayload((prev) => ({ ...prev, room: e.target.value }))} />
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={saveCourseEdit}>
            Save Changes
          </button>
        </div>
      </ActionModal>

      <ActionModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} title="Create Course">
        <div className="space-y-3">
          {createError && <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">{createError}</p>}
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Course Code" value={createPayload.code} onChange={(e) => setCreatePayload((prev) => ({ ...prev, code: e.target.value }))} />
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Course Title" value={createPayload.title} onChange={(e) => setCreatePayload((prev) => ({ ...prev, title: e.target.value }))} />
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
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
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Credits" value={createPayload.credits} onChange={(e) => setCreatePayload((prev) => ({ ...prev, credits: Number(e.target.value) || 0 }))} />
          </div>
          <select className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={createPayload.facultyId} onChange={(e) => setCreatePayload((prev) => ({ ...prev, facultyId: e.target.value }))}>
            <option value="">Assign Faculty</option>
            {facultyOptions.map((faculty) => (
              <option key={faculty._id} value={faculty._id}>{faculty.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <DateTimePicker
              selectsRange
              startDate={createScheduleRange.startDate}
              endDate={createScheduleRange.endDate}
              placeholder="Select class start and end"
              onChange={({ startDate, endDate }) => {
                setCreateScheduleRange({ startDate, endDate });
                if (!startDate || !endDate) return;
                setCreatePayload((prev) => ({ ...prev, schedule: rangeToSchedule(startDate, endDate) }));
              }}
            />
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Room" value={createPayload.room} onChange={(e) => setCreatePayload((prev) => ({ ...prev, room: e.target.value }))} />
          </div>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={createCourse}>
            Create
          </button>
        </div>
      </ActionModal>

      <ActionModal open={assignmentModalOpen} onClose={() => setAssignmentModalOpen(false)} title="Assignments">
        <div className="space-y-3">
          <input className="h-10 w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Title" value={assignmentPayload.title} onChange={(e) => setAssignmentPayload((prev) => ({ ...prev, title: e.target.value }))} />
          <textarea className="min-h-[90px] w-full rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm" placeholder="Description" value={assignmentPayload.description} onChange={(e) => setAssignmentPayload((prev) => ({ ...prev, description: e.target.value }))} />
          <DateTimePicker
            startDate={assignmentPayload.dueDate ? new Date(assignmentPayload.dueDate) : null}
            placeholder="Select due date and time"
            onChange={({ startDate }) => setAssignmentPayload((prev) => ({ ...prev, dueDate: startDate ? startDate.toISOString() : '' }))}
          />
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <input type="file" className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" onChange={(e) => setAssignmentPayload((prev) => ({ ...prev, file: e.target.files?.[0] || null }))} />
          </div>
          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={uploadAssignment}>Upload Assignment</button>

          <div className="space-y-2">
            {assignments.map((assignment) => (
              <div key={assignment._id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
                <div>
                  <p className="text-white">{assignment.title}</p>
                  <p className="text-xs text-gray-400">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                </div>
                <button className="rounded-lg border border-red-400/30 px-2 py-1 text-xs text-red-300" onClick={() => deleteAssignment(assignment._id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </ActionModal>

      <ActionModal open={materialsModalOpen} onClose={() => setMaterialsModalOpen(false)} title="Course Materials">
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
            <input className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" placeholder="Material title" value={materialPayload.title} onChange={(e) => setMaterialPayload((prev) => ({ ...prev, title: e.target.value }))} />
            <select className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" value={materialPayload.type} onChange={(e) => setMaterialPayload((prev) => ({ ...prev, type: e.target.value }))}>
              <option value="document">Document</option>
              <option value="notes">Notes</option>
              <option value="video">Video</option>
              <option value="link">Link</option>
            </select>
            <input type="file" className="h-10 rounded-lg border border-white/10 bg-[#0b152a] px-3 text-sm" onChange={(e) => setMaterialPayload((prev) => ({ ...prev, file: e.target.files?.[0] || null }))} />
          </div>

          <button className="rounded-lg border border-border bg-muted px-3 py-2 text-xs text-gray-200" onClick={uploadMaterial}>Upload Material</button>

          <div className="space-y-2">
            {materials.map((material) => (
              <div key={material._id} className="flex items-center justify-between rounded-lg border border-white/10 bg-[#0b152a] px-3 py-2 text-sm">
                <div>
                  <p className="text-white">{material.title}</p>
                  <p className="text-xs text-gray-400">{material.type}</p>
                </div>
                <button className="rounded-lg border border-red-400/30 px-2 py-1 text-xs text-red-300" onClick={() => deleteMaterial(material._id)}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </ActionModal>
    </>
  );
}

