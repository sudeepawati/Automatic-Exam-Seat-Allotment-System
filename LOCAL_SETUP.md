# Local Setup Guide — Automatic Exam Seat Allotment System (Django)

## Prerequisites

- **Python 3.10+** — [Download here](https://www.python.org/downloads/)
- **PostgreSQL** — [Download here](https://www.postgresql.org/download/) *(or use SQLite for quick testing)*
- **pip** *(comes with Python)*

## Step 1: Download the Project

### Option A: Download as ZIP from Replit
1. Click the three-dot menu (⋯) in your Replit project
2. Select **"Download as ZIP"**
3. Extract the folder anywhere on your machine

### Option B: Via Git
```bash
git clone <your-repo-url>
cd <project-folder>
```

## Step 2: Install Python Dependencies

```bash
pip install django psycopg2-binary dj-database-url whitenoise
```

## Step 3: Set Up the Database

### Option A: PostgreSQL (Recommended for production-like setup)

Create a database:
```bash
# Mac/Linux
psql -U postgres -c "CREATE DATABASE exam_allotment;"

# Windows (using pgAdmin or Command Prompt)
psql -U postgres
CREATE DATABASE exam_allotment;
\q
```

Create a `.env` file in the project root:
```
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/exam_allotment
SESSION_SECRET=any-random-secret-string
```

Then load it before running:
```bash
# Mac/Linux
export $(cat .env | xargs)

# Windows (PowerShell)
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/exam_allotment"
$env:SESSION_SECRET="any-random-secret-string"
```

### Option B: SQLite (Easiest for local testing)

Edit `exam_project/settings.py` — change DATABASES to:
```python
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}
```

No extra setup needed for SQLite.

## Step 4: Run Migrations

```bash
python manage.py migrate
```

## Step 5: Start the Server

```bash
python manage.py runserver
```

Open **http://127.0.0.1:8000** in your browser.

## Default Login

| Role    | URL              | Username | Password      |
|---------|------------------|----------|---------------|
| Admin   | /admin-portal/login/ | admin    | adminpassword |

## How to Use

### Admin
1. Go to `/admin-portal/login/` and log in
2. Add teachers using the "Add Teacher" button
3. Click on a department (CSE, EC, ME, Civil, EEE) to add subjects
4. Schedule exam date/time for each subject
5. Click **"Allot Seats and Room for Exam"** to assign rooms and seats

### Students
1. Go to `/register/` to register with Roll Number, Name, Department, Password
2. Log in at `/student/login/`
3. Dashboard shows your assigned room and seat number

### Teachers
1. Get credentials from the Admin
2. Log in at `/teacher/login/`
3. Dashboard shows your assigned room and all students with seat numbers

## Project Structure

```
manage.py                     ← Django entry point
exam_project/settings.py      ← Configuration
main/models.py                ← Database models
main/views.py                 ← All views/logic
main/urls.py                  ← URL routing
main/forms.py                 ← Form definitions
main/templates/main/          ← HTML templates (Bootstrap 5)
main/migrations/              ← Database migrations
```

## Troubleshooting

**"No module named django"** → Run `pip install django`

**Database connection error** → Check `DATABASE_URL` is correct and PostgreSQL is running

**Port already in use** → Use `python manage.py runserver 8080`

**Migrations needed** → Run `python manage.py makemigrations main && python manage.py migrate`
