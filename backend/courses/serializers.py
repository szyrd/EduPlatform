from rest_framework import serializers
from .models import Course, CourseEnrollment
from users.serializers import UserSerializer
from activities.serializers import ActivitySerializer
import logging

logger = logging.getLogger(__name__)


class CourseSerializer(serializers.ModelSerializer):
    """
    Serializer for Course model
    """
    activity = ActivitySerializer(read_only=True)
    instructor = UserSerializer(read_only=True)
    student_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Course
        fields = ['id', 'activity', 'title', 'description', 'instructor',
                  'start_date', 'end_date', 'is_active', 'student_count',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_student_count(self, obj):
        """Get enrolled student count"""
        return obj.students.count()


class CourseCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating courses
    """
    activity = serializers.PrimaryKeyRelatedField(
        queryset=__import__('activities.models', fromlist=['Activity']).Activity.objects.all()
    )
    
    class Meta:
        model = Course
        fields = ['activity', 'title', 'description', 'start_date', 'end_date', 'is_active']
    
    def create(self, validated_data):
        """Create new course"""
        instructor = self.context['request'].user
        course = Course.objects.create(
            instructor=instructor,
            **validated_data
        )
        logger.info(f"Course created: {course.title} by {instructor.username}")
        return course


class CourseDetailSerializer(serializers.ModelSerializer):
    """
    Detailed serializer for Course with student list
    """
    activity = ActivitySerializer(read_only=True)
    instructor = UserSerializer(read_only=True)
    students = UserSerializer(many=True, read_only=True)
    
    class Meta:
        model = Course
        fields = ['id', 'activity', 'title', 'description', 'instructor',
                  'students', 'start_date', 'end_date', 'is_active',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class CourseEnrollmentSerializer(serializers.ModelSerializer):
    """
    Serializer for CourseEnrollment model
    """
    student = UserSerializer(read_only=True)
    course = CourseSerializer(read_only=True)
    
    class Meta:
        model = CourseEnrollment
        fields = ['id', 'student', 'course', 'enrolled_at', 'progress']
        read_only_fields = ['id', 'student', 'enrolled_at']


class CourseEnrollmentCreateSerializer(serializers.ModelSerializer):
    """
    Serializer for creating course enrollment
    """
    class Meta:
        model = CourseEnrollment
        fields = ['course']
    
    def validate_course(self, value):
        """Validate if course is available for enrollment"""
        if not value.is_active:
            raise serializers.ValidationError("This course is not active.")
        
        return value
    
    def create(self, validated_data):
        """Create new enrollment"""
        student = self.context['request'].user
        course = validated_data['course']
        
        # Check if already enrolled
        if CourseEnrollment.objects.filter(student=student, course=course).exists():
            raise serializers.ValidationError("You are already enrolled in this course.")
        
        # Add student to course
        course.students.add(student)
        
        enrollment = CourseEnrollment.objects.create(
            student=student,
            course=course
        )
        
        logger.info(f"Student {student.username} enrolled in course {course.title}")
        return enrollment
