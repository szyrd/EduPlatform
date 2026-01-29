from rest_framework import generics, permissions, status
from rest_framework.response import Response
from .models import Assignment, Submission
from .serializers import (
    AssignmentSerializer,
    SubmissionSerializer,
    SubmissionCreateSerializer,
    SubmissionUpdateSerializer,
    SubmissionReviewSerializer
)
import logging

logger = logging.getLogger(__name__)


class AssignmentListView(generics.ListAPIView):
    """
    List all assignments
    GET /api/assignments/
    """
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        logger.info(f"Assignment list requested by: {user.username}")
        
        queryset = Assignment.objects.filter(is_active=True)
        
        # Filter by course if provided
        course_id = self.request.query_params.get('course')
        if course_id:
            queryset = queryset.filter(course_id=course_id)
        
        return queryset


class AssignmentDetailView(generics.RetrieveAPIView):
    """
    Retrieve assignment details
    GET /api/assignments/<id>/
    """
    queryset = Assignment.objects.all()
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def retrieve(self, request, *args, **kwargs):
        logger.info(f"Assignment detail requested by: {request.user.username}")
        return super().retrieve(request, *args, **kwargs)


class AssignmentCreateView(generics.CreateAPIView):
    """
    Create new assignment (curators only)
    POST /api/assignments/create/
    """
    queryset = Assignment.objects.all()
    serializer_class = AssignmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        user = request.user
        
        # Only curators can create assignments
        if not user.is_curator():
            logger.warning(f"Unauthorized assignment creation attempt by: {user.username}")
            return Response({
                'error': 'Only curators can create assignments'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Assignment creation by curator: {user.username}")
        return super().create(request, *args, **kwargs)


class SubmissionCreateView(generics.CreateAPIView):
    """
    Submit an assignment
    POST /api/assignments/submit/
    """
    serializer_class = SubmissionCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        user = request.user
        
        # Only students can submit assignments
        if not user.is_student():
            logger.warning(f"Non-student submission attempt by: {user.username}")
            return Response({
                'error': 'Only students can submit assignments'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Assignment submission by student: {user.username}")
        return super().create(request, *args, **kwargs)


class SubmissionUpdateView(generics.UpdateAPIView):
    """
    Update/resubmit an assignment
    PUT/PATCH /api/assignments/submissions/<id>/update/
    """
    serializer_class = SubmissionUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Students can only update their own submissions
        return Submission.objects.filter(student=self.request.user)
    
    def update(self, request, *args, **kwargs):
        logger.info(f"Submission update by: {request.user.username}")
        return super().update(request, *args, **kwargs)


class MySubmissionsView(generics.ListAPIView):
    """
    List user's submissions
    GET /api/assignments/my-submissions/
    """
    serializer_class = SubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        logger.info(f"My submissions requested by: {user.username}")
        
        queryset = Submission.objects.filter(student=user)
        
        # Filter by assignment if provided
        assignment_id = self.request.query_params.get('assignment')
        if assignment_id:
            queryset = queryset.filter(assignment_id=assignment_id)
        
        return queryset


class SubmissionDetailView(generics.RetrieveAPIView):
    """
    Retrieve submission details
    GET /api/assignments/submissions/<id>/
    """
    serializer_class = SubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Students can only view their own submissions
        if user.is_student():
            return Submission.objects.filter(student=user)
        
        # Curators and managers can view all submissions
        return Submission.objects.all()
    
    def retrieve(self, request, *args, **kwargs):
        logger.info(f"Submission detail requested by: {request.user.username}")
        return super().retrieve(request, *args, **kwargs)


class PendingSubmissionsView(generics.ListAPIView):
    """
    List pending submissions for review (curators only)
    GET /api/assignments/pending-submissions/
    """
    serializer_class = SubmissionSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Only curators can view pending submissions
        if not user.is_curator():
            logger.warning(f"Unauthorized pending submissions access by: {user.username}")
            return Submission.objects.none()
        
        logger.info(f"Pending submissions requested by curator: {user.username}")
        return Submission.objects.filter(status=Submission.STATUS_PENDING)


class SubmissionReviewView(generics.UpdateAPIView):
    """
    Review a submission (curators only)
    PUT/PATCH /api/assignments/submissions/<id>/review/
    """
    serializer_class = SubmissionReviewSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        
        # Only curators can review submissions
        if not user.is_curator():
            return Submission.objects.none()
        
        return Submission.objects.all()
    
    def update(self, request, *args, **kwargs):
        user = request.user
        
        if not user.is_curator():
            logger.warning(f"Unauthorized review attempt by: {user.username}")
            return Response({
                'error': 'Only curators can review submissions'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Submission review by curator: {user.username}")
        return super().update(request, *args, **kwargs)
