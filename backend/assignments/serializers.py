from rest_framework import serializers
from .models import Assignment, Submission
from users.serializers import UserSerializer
from courses.serializers import CourseSerializer
import logging

logger = logging.getLogger(__name__)


class AssignmentSerializer(serializers.ModelSerializer):
    """
    Serializer for Assignment model
    """
    course = CourseSerializer(read_only=True)
    submission_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Assignment
        fields = ['id', 'course', 'title', 'description', 'due_date',
                  'max_score', 'is_active', 'submission_count',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_submission_count(self, obj):
        """Get total submission count"""
        return obj.submissions.count()


class SubmissionSerializer(serializers.ModelSerializer):
    """
    Serializer for Submission model
    """
    assignment = AssignmentSerializer(read_only=True)
    student = UserSerializer(read_only=True)
    reviewed_by = UserSerializer(read_only=True)
    
    class Meta:
        model = Submission
        fields = ['id', 'assignment', 'student', 'content', 'file',
                  'status', 'score', 'reviewed_by', 'feedback',
                  'reviewed_at', 'submitted_at', 'updated_at']
        read_only_fields = ['id', 'student', 'status', 'score', 
                            'reviewed_by', 'feedback', 'reviewed_at',
                            'submitted_at', 'updated_at']


class SubmissionCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating submission
    """
    class Meta:
        model = Submission
        fields = ['assignment', 'content', 'file']
    
    def validate_assignment(self, value):
        """Validate if assignment is active"""
        if not value.is_active:
            raise serializers.ValidationError("This assignment is not active.")
        
        return value
    
    def create(self, validated_data):
        """Create new submission"""
        student = self.context['request'].user
        assignment = validated_data['assignment']
        
        # Check if already submitted
        if Submission.objects.filter(student=student, assignment=assignment).exists():
            raise serializers.ValidationError("You have already submitted this assignment.")
        
        submission = Submission.objects.create(
            student=student,
            **validated_data
        )
        
        logger.info(f"Student {student.username} submitted assignment {assignment.title}")
        return submission


class SubmissionUpdateSerializer(serializers.ModelSerializer):
    """
    Serializer for updating submission (re-submit)
    """
    class Meta:
        model = Submission
        fields = ['content', 'file']
    
    def update(self, instance, validated_data):
        """Update submission and reset status to pending"""
        instance.content = validated_data.get('content', instance.content)
        instance.file = validated_data.get('file', instance.file)
        instance.status = Submission.STATUS_PENDING
        instance.score = None
        instance.feedback = None
        instance.reviewed_by = None
        instance.reviewed_at = None
        instance.save()
        
        logger.info(f"Submission updated: {instance.student.username} - {instance.assignment.title}")
        return instance


class SubmissionReviewSerializer(serializers.ModelSerializer):
    """
    Serializer for curator to review submissions
    """
    class Meta:
        model = Submission
        fields = ['status', 'score', 'feedback']
    
    def validate_status(self, value):
        """Validate status choices"""
        if value not in [Submission.STATUS_APPROVED, Submission.STATUS_REJECTED]:
            raise serializers.ValidationError("Status must be 'approved' or 'rejected'.")
        return value
    
    def validate(self, attrs):
        """Validate review data"""
        if attrs.get('status') == Submission.STATUS_REJECTED and not attrs.get('feedback'):
            raise serializers.ValidationError({
                "feedback": "Feedback is required when rejecting a submission."
            })
        return attrs
    
    def update(self, instance, validated_data):
        """Update submission with review"""
        from django.utils import timezone
        
        reviewer = self.context['request'].user
        
        instance.status = validated_data.get('status', instance.status)
        instance.score = validated_data.get('score', instance.score)
        instance.feedback = validated_data.get('feedback', instance.feedback)
        instance.reviewed_by = reviewer
        instance.reviewed_at = timezone.now()
        instance.save()
        
        logger.info(f"Submission reviewed by {reviewer.username}: {instance.student.username} - {instance.assignment.title}, status: {instance.status}")
        return instance
