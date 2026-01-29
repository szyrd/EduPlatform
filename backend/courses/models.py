from django.db import models
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class Course(models.Model):
    """
    Course model - represents a classroom/course within an activity
    """
    activity = models.ForeignKey(
        'activities.Activity',
        on_delete=models.CASCADE,
        related_name='courses'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    instructor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        related_name='instructed_courses'
    )
    students = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        related_name='enrolled_courses',
        blank=True
    )
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Course'
        verbose_name_plural = 'Courses'
    
    def __str__(self):
        return f"{self.title} - {self.activity.title}"
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving course: {self.title}")
        super().save(*args, **kwargs)


class CourseEnrollment(models.Model):
    """
    Tracks student enrollments in courses
    """
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='course_enrollments'
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name='enrollments'
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    progress = models.IntegerField(default=0, help_text="Progress percentage (0-100)")
    
    class Meta:
        unique_together = ['student', 'course']
        ordering = ['-enrolled_at']
        verbose_name = 'Course Enrollment'
        verbose_name_plural = 'Course Enrollments'
    
    def __str__(self):
        return f"{self.student.username} - {self.course.title}"
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving enrollment: {self.student.username} in {self.course.title}")
        super().save(*args, **kwargs)
