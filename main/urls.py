from django.urls import path
from django.views.generic import RedirectView
from . import views

urlpatterns = [
    # Home
    path('', views.home, name='home'),
    
    # Redirect /admin to admin portal
    path('admin/', RedirectView.as_view(url='/admin-portal/login/', permanent=False), name='admin_redirect'),

    # Student
    path('register/', views.student_register, name='student_register'),
    path('student/login/', views.student_login, name='student_login'),
    path('student/dashboard/', views.student_dashboard, name='student_dashboard'),

    # Teacher
    path('teacher/login/', views.teacher_login, name='teacher_login'),
    path('teacher/dashboard/', views.teacher_dashboard, name='teacher_dashboard'),

    # Admin
    path('admin-portal/login/', views.admin_login, name='admin_login'),
    path('admin-portal/dashboard/', views.admin_dashboard, name='admin_dashboard'),
    path('admin-portal/add-teacher/', views.admin_add_teacher, name='admin_add_teacher'),
    path('admin-portal/delete-teacher/<int:teacher_id>/', views.admin_delete_teacher, name='admin_delete_teacher'),
    path('admin-portal/allot-seats/', views.admin_allot_seats, name='admin_allot_seats'),
    path('admin-portal/allotment-overview/', views.admin_allotment_overview, name='admin_allotment_overview'),

    # Department management
    path('admin-portal/department/<str:dept_code>/', views.admin_department, name='admin_department'),
    path('admin-portal/department/<str:dept_code>/add-subject/', views.admin_add_subject, name='admin_add_subject'),
    path('admin-portal/subject/<int:subject_id>/delete/', views.admin_delete_subject, name='admin_delete_subject'),
    path('admin-portal/subject/<int:subject_id>/schedule/', views.admin_schedule_exam, name='admin_schedule_exam'),
    path('admin-portal/subject/<int:subject_id>/allot/', views.admin_allot_for_subject, name='admin_allot_for_subject'),

    # Logout
    path('logout/', views.logout_view, name='logout'),
]
