from rest_framework import serializers
from .models import Activity, ActivityRegistration
from users.serializers import UserSerializer
import logging

logger = logging.getLogger(__name__)


class ActivitySerializer(serializers.ModelSerializer):
    """
    Serializer for Activity model
    """
    created_by = UserSerializer(read_only=True)
    is_full = serializers.SerializerMethodField()
    registration_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Activity
        fields = ['id', 'title', 'description', 'start_date', 'end_date',
                  'max_participants', 'is_active', 'created_by', 'is_full',
                  'registration_count', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']
    
    def get_is_full(self, obj):
        """Check if activity is full"""
        return obj.is_full()
    
    def get_registration_count(self, obj):
        """Get total registration count"""
        return obj.registrations.count()


class ActivityRegistrationSerializer(serializers.ModelSerializer):
    """
    Serializer for ActivityRegistration model
    """
    user = UserSerializer(read_only=True)
    activity = ActivitySerializer(read_only=True)
    
    class Meta:
        model = ActivityRegistration
        fields = ['id', 'user', 'activity', 'status', 
                  'registered_at', 'updated_at']
        read_only_fields = ['id', 'user', 'registered_at', 'updated_at']


class ActivityRegistrationCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating activity registration
    """
    class Meta:
        model = ActivityRegistration
        fields = ['activity']
    
    def validate_activity(self, value):
        """Validate if activity is available for registration"""
        if not value.is_active:
            raise serializers.ValidationError("This activity is not active.")
        
        if value.is_full():
            raise serializers.ValidationError("This activity is full.")
        
        return value
    
    def create(self, validated_data):
        """Create new registration"""
        user = self.context['request'].user
        activity = validated_data['activity']
        
        # Check if already registered
        if ActivityRegistration.objects.filter(user=user, activity=activity).exists():
            raise serializers.ValidationError("You are already registered for this activity.")
        
        registration = ActivityRegistration.objects.create(
            user=user,
            activity=activity
        )
        
        logger.info(f"User {user.username} registered for activity {activity.title}")
        return registration
