from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Course, CourseEnrollment
from .serializers import (
    CourseSerializer,
    CourseDetailSerializer,
    CourseEnrollmentSerializer,
    CourseEnrollmentCreateSerializer,
    CourseCreateSerializer
)
import logging

logger = logging.getLogger(__name__)


class CourseListView(generics.ListAPIView):
    """
    List all courses
    GET /api/courses/
    """
    queryset = Course.objects.filter(is_active=True)
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        logger.info(f"Course list requested by: {self.request.user.username}")
        queryset = Course.objects.filter(is_active=True)
        
        # Filter by activity if provided
        activity_id = self.request.query_params.get('activity')
        if activity_id:
            queryset = queryset.filter(activity_id=activity_id)
        
        return queryset


class CourseDetailView(generics.RetrieveAPIView):
    """
    Retrieve course details
    GET /api/courses/<id>/
    """
    queryset = Course.objects.all()
    serializer_class = CourseDetailSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def retrieve(self, request, *args, **kwargs):
        logger.info(f"Course detail requested by: {request.user.username}")
        return super().retrieve(request, *args, **kwargs)


class CourseCreateView(generics.CreateAPIView):
    """
    Create new course (managers/curators only)
    POST /api/courses/create/
    """
    queryset = Course.objects.all()
    serializer_class = CourseCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        user = request.user
        
        # Only managers and curators can create courses
        if not (user.is_manager() or user.is_curator()):
            logger.warning(f"Unauthorized course creation attempt by: {user.username}")
            return Response({
                'error': 'Only managers and curators can create courses'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Course creation by: {user.username}")
        return super().create(request, *args, **kwargs)


class CourseEnrollmentView(generics.CreateAPIView):
    """
    Enroll in a course
    POST /api/courses/enroll/
    """
    serializer_class = CourseEnrollmentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        user = request.user
        
        # Only students can enroll
        if not user.is_student():
            logger.warning(f"Non-student enrollment attempt by: {user.username}")
            return Response({
                'error': 'Only students can enroll in courses'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Course enrollment attempt by: {user.username}")
        return super().create(request, *args, **kwargs)


class MyCoursesView(generics.ListAPIView):
    """
    List user's enrolled courses
    GET /api/courses/my-courses/
    """
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        logger.info(f"My courses requested by: {user.username}")
        
        if user.is_student():
            # Return courses student is enrolled in
            return Course.objects.filter(students=user, is_active=True)
        elif user.is_curator():
            # Return courses curator is instructing
            return Course.objects.filter(instructor=user, is_active=True)
        else:
            # Managers can see all courses
            return Course.objects.filter(is_active=True)


class CourseEnrollmentListView(generics.ListAPIView):
    """
    List enrollments for a specific course (instructors/managers only)
    GET /api/courses/<course_id>/enrollments/
    """
    serializer_class = CourseEnrollmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        course_id = self.kwargs.get('course_id')
        
        logger.info(f"Course enrollments requested by: {user.username} for course {course_id}")
        
        # Only instructors and managers can view enrollments
        if not (user.is_manager() or user.is_curator()):
            return CourseEnrollment.objects.none()
        
        return CourseEnrollment.objects.filter(course_id=course_id)
