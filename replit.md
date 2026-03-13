# Automatic Exam Seat Allotment System

A Django-based web application for automatically allocating exam seats to students in examination halls.

## Stack

- **Backend:** Python 3.11 + Django 5
- **Database:** PostgreSQL (via psycopg2 + dj-database-url)
- **Frontend:** Django Templates + Bootstrap 5
- **Session:** Django's built-in session framework
- **Static files:** WhiteNoise

## Project Structure

```
manage.py                     # Django management entry point
exam_project/                 # Django project package
    settings.py               # Configuration (DB, apps, middleware)
    urls.py                   # Root URL routing
    wsgi.py                   # WSGI entry point
main/                         # Main Django app
    models.py                 # Student, Teacher, Subject, Room, SeatAllotment
    views.py                  # All view logic
    urls.py                   # URL patterns
    forms.py                  # Form classes
    templates/main/           # All HTML templates (Bootstrap 5)
        base.html             # Base layout with top nav
        home.html             # Landing page
        register.html         # Student registration
        student_login.html    # Student login
        teacher_login.html    # Teacher login
        admin_login.html      # Admin login
        admin_dashboard.html  # Admin panel
        admin_department.html # Department detail (subjects, students)
        admin_allotment_overview.html  # All rooms/allotments
        student_dashboard.html # Student seat info
        teacher_dashboard.html # Teacher room info
    migrations/               # Database migrations
```

## Roles & Credentials

| Role    | Login Page        | Default Credentials                    |
|---------|-------------------|----------------------------------------|
| Admin   | /admin-portal/login/ | username: `admin`, password: `adminpassword` |
| Teacher | /teacher/login/   | Set by Admin via dashboard             |
| Student | /student/login/   | Roll number + password (self-register) |

## Key Features

- **Student Registration:** Roll number, name, department (CSE/EC/ME/Civil/EEE), password
- **Department Management:** Admin views students by department
- **Subject Management:** Admin adds subjects per department with exam date/time scheduling
- **Global Seat Allotment:** Randomly distributes all students across rooms (max 15 per room, 1 teacher per room)
- **Per-Subject Allotment:** Allot students of a specific department for a specific exam
- **Student Dashboard:** View assigned room, seat number, invigilator, subject info
- **Teacher Dashboard:** View assigned room(s) and student list with seat numbers

## Running Locally

```bash
python manage.py migrate
python manage.py runserver 0.0.0.0:5000
```

Set `DATABASE_URL` and `SESSION_SECRET` in `.env`.

## Workflow

The `Start application` workflow runs:
```
python manage.py runserver 0.0.0.0:5000
```
