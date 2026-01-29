from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Activity, ActivityRegistration
from .serializers import (
    ActivitySerializer,
    ActivityRegistrationSerializer,
    ActivityRegistrationCreateSerializer
)
import logging

logger = logging.getLogger(__name__)


class ActivityListView(generics.ListAPIView):
    """
    List all activities
    GET /api/activities/
    """
    queryset = Activity.objects.filter(is_active=True)
    serializer_class = ActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        logger.info(f"Activity list requested by: {self.request.user.username}")
        return Activity.objects.filter(is_active=True)


class ActivityDetailView(generics.RetrieveAPIView):
    """
    Retrieve activity details
    GET /api/activities/<id>/
    """
    queryset = Activity.objects.all()
    serializer_class = ActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def retrieve(self, request, *args, **kwargs):
        logger.info(f"Activity detail requested by: {request.user.username}")
        return super().retrieve(request, *args, **kwargs)


class ActivityCreateView(generics.CreateAPIView):
    """
    Create new activity (managers only)
    POST /api/activities/create/
    """
    queryset = Activity.objects.all()
    serializer_class = ActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        user = request.user
        
        # Only managers can create activities
        if not user.is_manager():
            logger.warning(f"Unauthorized activity creation attempt by: {user.username}")
            return Response({
                'error': 'Only managers can create activities'
            }, status=status.HTTP_403_FORBIDDEN)
        
        logger.info(f"Activity creation by manager: {user.username}")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save(created_by=user)
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class ActivityRegistrationView(generics.CreateAPIView):
    """
    Register for an activity
    POST /api/activities/register/
    """
    serializer_class = ActivityRegistrationCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        logger.info(f"Activity registration attempt by: {request.user.username}")
        return super().create(request, *args, **kwargs)


class MyActivityRegistrationsView(generics.ListAPIView):
    """
    List user's activity registrations
    GET /api/activities/my-registrations/
    """
    serializer_class = ActivityRegistrationSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        logger.info(f"Activity registrations requested by: {user.username}")
        return ActivityRegistration.objects.filter(user=user)


class MyActivitiesView(generics.ListAPIView):
    """
    List activities user is registered for
    GET /api/activities/my-activities/
    """
    serializer_class = ActivitySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        logger.info(f"My activities requested by: {user.username}")
        
        # Get activities user is registered for with approved status
        registrations = ActivityRegistration.objects.filter(
            user=user,
            status=ActivityRegistration.STATUS_APPROVED
        )
        activity_ids = registrations.values_list('activity_id', flat=True)
        
        return Activity.objects.filter(id__in=activity_ids, is_active=True)
