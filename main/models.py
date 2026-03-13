from django.db import models

DEPARTMENT_CHOICES = [
    ('CSE', 'Computer Science & Engineering'),
    ('EC', 'Electronics & Communication'),
    ('ME', 'Mechanical Engineering'),
    ('Civil', 'Civil Engineering'),
    ('EEE', 'Electrical & Electronics Engineering'),
]


class Teacher(models.Model):
    username = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=200)
    password = models.CharField(max_length=100)

    def __str__(self):
        return f"{self.name} ({self.username})"


class Student(models.Model):
    roll_number = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=200)
    password = models.CharField(max_length=100)
    department = models.CharField(max_length=10, choices=DEPARTMENT_CHOICES)

    def __str__(self):
        return f"{self.name} ({self.roll_number}) - {self.department}"

    def get_department_display_name(self):
        return dict(DEPARTMENT_CHOICES).get(self.department, self.department)


class Subject(models.Model):
    name = models.CharField(max_length=200)
    department = models.CharField(max_length=10, choices=DEPARTMENT_CHOICES)
    exam_date = models.DateField(null=True, blank=True)
    exam_time = models.TimeField(null=True, blank=True)

    def __str__(self):
        return f"{self.name} ({self.department})"

    def get_department_display_name(self):
        return dict(DEPARTMENT_CHOICES).get(self.department, self.department)

    class Meta:
        ordering = ['department', 'name']


class Room(models.Model):
    name = models.CharField(max_length=100)
    teacher = models.ForeignKey(Teacher, on_delete=models.CASCADE)
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, null=True, blank=True)

    def __str__(self):
        return self.name


class SeatAllotment(models.Model):
    student = models.ForeignKey(Student, on_delete=models.CASCADE)
    room = models.ForeignKey(Room, on_delete=models.CASCADE)
    seat_number = models.IntegerField()

    def __str__(self):
        return f"{self.student.name} - {self.room.name} - Seat {self.seat_number}"

    class Meta:
        unique_together = [('student', 'room')]
