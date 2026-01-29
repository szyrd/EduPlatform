from django.urls import path
from .views import (
    CourseListView,
    CourseDetailView,
    CourseCreateView,
    CourseEnrollmentView,
    MyCoursesView,
    CourseEnrollmentListView
)

urlpatterns = [
    path('', CourseListView.as_view(), name='course-list'),
    path('<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('create/', CourseCreateView.as_view(), name='course-create'),
    path('enroll/', CourseEnrollmentView.as_view(), name='course-enroll'),
    path('my-courses/', MyCoursesView.as_view(), name='my-courses'),
    path('<int:course_id>/enrollments/', CourseEnrollmentListView.as_view(), name='course-enrollments'),
]
