import random
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from .models import Student, Teacher, Subject, Room, SeatAllotment, DEPARTMENT_CHOICES
from .forms import (
    StudentRegisterForm, StudentLoginForm, TeacherLoginForm,
    AdminLoginForm, AddTeacherForm, AddSubjectForm, ScheduleExamForm
)

ADMIN_USERNAME = 'admin'
ADMIN_PASSWORD = 'adminpassword'


# ──────────────────────────────────────────────
# HOME
# ──────────────────────────────────────────────

def home(request):
    return render(request, 'main/home.html')


# ──────────────────────────────────────────────
# STUDENT REGISTER & LOGIN
# ──────────────────────────────────────────────

def student_register(request):
    if request.method == 'POST':
        form = StudentRegisterForm(request.POST)
        if form.is_valid():
            student = Student.objects.create(
                roll_number=form.cleaned_data['roll_number'],
                name=form.cleaned_data['name'],
                department=form.cleaned_data['department'],
                password=form.cleaned_data['password'],
            )
            request.session['user_id'] = student.id
            request.session['user_role'] = 'student'
            request.session['user_name'] = student.name
            messages.success(request, f'Registration successful! Welcome, {student.name}.')
            return redirect('student_dashboard')
    else:
        form = StudentRegisterForm()
    return render(request, 'main/register.html', {'form': form})


def student_login(request):
    if request.method == 'POST':
        form = StudentLoginForm(request.POST)
        if form.is_valid():
            roll = form.cleaned_data['roll_number']
            pwd = form.cleaned_data['password']
            try:
                student = Student.objects.get(roll_number=roll)
                if student.password == pwd:
                    request.session['user_id'] = student.id
                    request.session['user_role'] = 'student'
                    request.session['user_name'] = student.name
                    return redirect('student_dashboard')
                else:
                    messages.error(request, 'Incorrect password.')
            except Student.DoesNotExist:
                messages.error(request, 'Roll Number not found. Please register first.')
    else:
        form = StudentLoginForm()
    return render(request, 'main/student_login.html', {'form': form})


# ──────────────────────────────────────────────
# TEACHER LOGIN
# ──────────────────────────────────────────────

def teacher_login(request):
    if request.method == 'POST':
        form = TeacherLoginForm(request.POST)
        if form.is_valid():
            uname = form.cleaned_data['username']
            pwd = form.cleaned_data['password']
            try:
                teacher = Teacher.objects.get(username=uname)
                if teacher.password == pwd:
                    request.session['user_id'] = teacher.id
                    request.session['user_role'] = 'teacher'
                    request.session['user_name'] = teacher.name
                    return redirect('teacher_dashboard')
                else:
                    messages.error(request, 'Incorrect password.')
            except Teacher.DoesNotExist:
                messages.error(request, 'Teacher username not found.')
    else:
        form = TeacherLoginForm()
    return render(request, 'main/teacher_login.html', {'form': form})


# ──────────────────────────────────────────────
# ADMIN LOGIN
# ──────────────────────────────────────────────

def admin_login(request):
    if request.method == 'POST':
        form = AdminLoginForm(request.POST)
        if form.is_valid():
            uname = form.cleaned_data['username']
            pwd = form.cleaned_data['password']
            if uname == ADMIN_USERNAME and pwd == ADMIN_PASSWORD:
                request.session['user_role'] = 'admin'
                request.session['user_name'] = 'Administrator'
                return redirect('admin_dashboard')
            else:
                messages.error(request, 'Invalid admin credentials.')
    else:
        form = AdminLoginForm()
    return render(request, 'main/admin_login.html', {'form': form})


# ──────────────────────────────────────────────
# LOGOUT
# ──────────────────────────────────────────────

def logout_view(request):
    request.session.flush()
    messages.success(request, 'You have been logged out.')
    return redirect('home')


# ──────────────────────────────────────────────
# STUDENT DASHBOARD
# ──────────────────────────────────────────────

def student_dashboard(request):
    if request.session.get('user_role') != 'student':
        messages.error(request, 'Please log in as a student.')
        return redirect('student_login')
    student_id = request.session.get('user_id')
    student = get_object_or_404(Student, id=student_id)
    allotment = None
    room = None
    try:
        allotment = SeatAllotment.objects.select_related('room', 'room__teacher', 'room__subject').filter(student=student).first()
        if allotment:
            room = allotment.room
    except SeatAllotment.DoesNotExist:
        pass
    return render(request, 'main/student_dashboard.html', {
        'student': student,
        'allotment': allotment,
        'room': room,
    })


# ──────────────────────────────────────────────
# TEACHER DASHBOARD
# ──────────────────────────────────────────────

def teacher_dashboard(request):
    if request.session.get('user_role') != 'teacher':
        messages.error(request, 'Please log in as a teacher.')
        return redirect('teacher_login')
    teacher_id = request.session.get('user_id')
    teacher = get_object_or_404(Teacher, id=teacher_id)
    rooms = Room.objects.filter(teacher=teacher).select_related('subject')
    rooms_data = []
    for room in rooms:
        allotments = SeatAllotment.objects.filter(room=room).select_related('student').order_by('seat_number')
        rooms_data.append({'room': room, 'allotments': allotments})
    return render(request, 'main/teacher_dashboard.html', {
        'teacher': teacher,
        'rooms_data': rooms_data,
    })


# ──────────────────────────────────────────────
# ADMIN DASHBOARD
# ──────────────────────────────────────────────

def admin_dashboard(request):
    if request.session.get('user_role') != 'admin':
        messages.error(request, 'Admin access required.')
        return redirect('admin_login')

    departments = []
    for code, label in DEPARTMENT_CHOICES:
        count = Student.objects.filter(department=code).count()
        departments.append({'code': code, 'label': label, 'count': count})

    total_students = Student.objects.count()
    total_teachers = Teacher.objects.count()
    teachers = Teacher.objects.all()
    add_teacher_form = AddTeacherForm()

    return render(request, 'main/admin_dashboard.html', {
        'departments': departments,
        'total_students': total_students,
        'total_teachers': total_teachers,
        'teachers': teachers,
        'add_teacher_form': add_teacher_form,
    })


def admin_add_teacher(request):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    if request.method == 'POST':
        form = AddTeacherForm(request.POST)
        if form.is_valid():
            Teacher.objects.create(
                username=form.cleaned_data['username'],
                name=form.cleaned_data['name'],
                password=form.cleaned_data['password'],
            )
            messages.success(request, f"Teacher '{form.cleaned_data['name']}' added successfully.")
        else:
            for field, errs in form.errors.items():
                for e in errs:
                    messages.error(request, e)
    return redirect('admin_dashboard')


def admin_delete_teacher(request, teacher_id):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    teacher = get_object_or_404(Teacher, id=teacher_id)
    teacher.delete()
    messages.success(request, f"Teacher deleted successfully.")
    return redirect('admin_dashboard')


# ──────────────────────────────────────────────
# DEPARTMENT VIEW (Admin)
# ──────────────────────────────────────────────

def admin_department(request, dept_code):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    dept_label = dict(DEPARTMENT_CHOICES).get(dept_code, dept_code)
    students = Student.objects.filter(department=dept_code).order_by('roll_number')
    subjects = Subject.objects.filter(department=dept_code).order_by('name')
    add_subject_form = AddSubjectForm()
    return render(request, 'main/admin_department.html', {
        'dept_code': dept_code,
        'dept_label': dept_label,
        'students': students,
        'subjects': subjects,
        'add_subject_form': add_subject_form,
    })


def admin_add_subject(request, dept_code):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    if request.method == 'POST':
        form = AddSubjectForm(request.POST)
        if form.is_valid():
            Subject.objects.create(
                name=form.cleaned_data['name'],
                department=dept_code,
            )
            messages.success(request, f"Subject '{form.cleaned_data['name']}' added to {dept_code}.")
    return redirect('admin_department', dept_code=dept_code)


def admin_delete_subject(request, subject_id):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    subject = get_object_or_404(Subject, id=subject_id)
    dept_code = subject.department
    subject.delete()
    messages.success(request, 'Subject deleted.')
    return redirect('admin_department', dept_code=dept_code)


def admin_schedule_exam(request, subject_id):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    subject = get_object_or_404(Subject, id=subject_id)
    if request.method == 'POST':
        form = ScheduleExamForm(request.POST)
        if form.is_valid():
            subject.exam_date = form.cleaned_data['exam_date']
            subject.exam_time = form.cleaned_data['exam_time']
            subject.save()
            messages.success(request, f"Exam scheduled for '{subject.name}' on {subject.exam_date} at {subject.exam_time}.")
        else:
            for field, errs in form.errors.items():
                for e in errs:
                    messages.error(request, e)
    return redirect('admin_department', dept_code=subject.department)


# ──────────────────────────────────────────────
# SEAT ALLOTMENT (Admin)
# ──────────────────────────────────────────────

def admin_allot_seats(request):
    """Allot all students across departments into rooms (max 15 per room, 1 teacher per room)."""
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')

    if request.method != 'POST':
        return redirect('admin_dashboard')

    students = list(Student.objects.all())
    teachers = list(Teacher.objects.all())

    if not students:
        messages.error(request, 'No students registered yet.')
        return redirect('admin_dashboard')

    needed_rooms = (len(students) + 14) // 15

    if len(teachers) < needed_rooms:
        messages.error(
            request,
            f'Not enough teachers. Need {needed_rooms} teachers for {len(students)} students '
            f'(max 15 per room), but only {len(teachers)} teacher(s) available.'
        )
        return redirect('admin_dashboard')

    # Clear previous allotments and rooms
    SeatAllotment.objects.all().delete()
    Room.objects.all().delete()

    # Shuffle students randomly
    random.shuffle(students)

    rooms_created = 0
    students_allotted = 0

    for i in range(needed_rooms):
        teacher = teachers[i]
        room = Room.objects.create(name=f'Room {i + 1}', teacher=teacher)
        rooms_created += 1

        batch = students[i * 15: (i + 1) * 15]
        for seat_num, student in enumerate(batch, start=1):
            SeatAllotment.objects.create(
                student=student,
                room=room,
                seat_number=seat_num,
            )
            students_allotted += 1

    messages.success(
        request,
        f'Allotment complete! {rooms_created} room(s) created, {students_allotted} student(s) assigned.'
    )
    return redirect('admin_dashboard')


def admin_allot_for_subject(request, subject_id):
    """Allot students of a specific department+subject into rooms."""
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')

    subject = get_object_or_404(Subject, id=subject_id)

    if request.method != 'POST':
        return redirect('admin_department', dept_code=subject.department)

    students = list(Student.objects.filter(department=subject.department))
    teachers = list(Teacher.objects.all())

    if not students:
        messages.error(request, f'No students in {subject.department} department.')
        return redirect('admin_department', dept_code=subject.department)

    needed_rooms = (len(students) + 14) // 15

    if len(teachers) < needed_rooms:
        messages.error(
            request,
            f'Not enough teachers. Need {needed_rooms}, have {len(teachers)}.'
        )
        return redirect('admin_department', dept_code=subject.department)

    # Clear old allotments for rooms linked to this subject
    old_rooms = Room.objects.filter(subject=subject)
    SeatAllotment.objects.filter(room__in=old_rooms).delete()
    old_rooms.delete()

    random.shuffle(students)

    rooms_created = 0
    students_allotted = 0

    for i in range(needed_rooms):
        teacher = teachers[i]
        room = Room.objects.create(
            name=f'{subject.department} {subject.name} - Room {i + 1}',
            teacher=teacher,
            subject=subject,
        )
        rooms_created += 1
        batch = students[i * 15: (i + 1) * 15]
        for seat_num, student in enumerate(batch, start=1):
            SeatAllotment.objects.create(student=student, room=room, seat_number=seat_num)
            students_allotted += 1

    messages.success(
        request,
        f'Allotment for "{subject.name}" complete! {rooms_created} room(s), {students_allotted} student(s).'
    )
    return redirect('admin_department', dept_code=subject.department)


# ──────────────────────────────────────────────
# ALLOTMENT OVERVIEW (Admin)
# ──────────────────────────────────────────────

def admin_allotment_overview(request):
    if request.session.get('user_role') != 'admin':
        return redirect('admin_login')
    rooms = Room.objects.select_related('teacher', 'subject').all().order_by('name')
    rooms_data = []
    for room in rooms:
        allotments = SeatAllotment.objects.filter(room=room).select_related('student').order_by('seat_number')
        rooms_data.append({'room': room, 'allotments': allotments})
    return render(request, 'main/admin_allotment_overview.html', {'rooms_data': rooms_data})
