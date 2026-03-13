import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'exam_project.settings')
django.setup()

from main.models import Student, Teacher, Subject, Room, SeatAllotment

print('=== Database Contents ===')
print(f'Students: {Student.objects.count()}')
print(f'Teachers: {Teacher.objects.count()}')
print(f'Subjects: {Subject.objects.count()}')
print(f'Rooms: {Room.objects.count()}')
print(f'Allotments: {SeatAllotment.objects.count()}')

if Student.objects.count() > 0:
    print('\n=== Students ===')
    for s in Student.objects.all()[:5]:
        print(f'  - {s.roll_number}: {s.name} ({s.department})')

if Teacher.objects.count() > 0:
    print('\n=== Teachers ===')
    for t in Teacher.objects.all()[:5]:
        print(f'  - {t.username}: {t.name}')
