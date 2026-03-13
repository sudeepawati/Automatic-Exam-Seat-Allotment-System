from django.contrib import admin
from .models import Teacher, Student, Subject, Room, SeatAllotment


class TeacherAdmin(admin.ModelAdmin):
    list_display = ['username', 'name']
    search_fields = ['username', 'name']
    list_filter = ['username']


class StudentAdmin(admin.ModelAdmin):
    list_display = ['roll_number', 'name', 'department']
    search_fields = ['roll_number', 'name']
    list_filter = ['department']


class SubjectAdmin(admin.ModelAdmin):
    list_display = ['name', 'department', 'exam_date', 'exam_time']
    search_fields = ['name', 'department']
    list_filter = ['department', 'exam_date']


class RoomAdmin(admin.ModelAdmin):
    list_display = ['name', 'teacher', 'subject']
    search_fields = ['name']
    list_filter = ['teacher', 'subject']


class SeatAllotmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'room', 'seat_number']
    search_fields = ['student__name', 'room__name']
    list_filter = ['room', 'student__department']


# Register models
admin.site.register(Teacher, TeacherAdmin)
admin.site.register(Student, StudentAdmin)
admin.site.register(Subject, SubjectAdmin)
admin.site.register(Room, RoomAdmin)
admin.site.register(SeatAllotment, SeatAllotmentAdmin)
