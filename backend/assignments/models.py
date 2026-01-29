from django.db import models
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class Assignment(models.Model):
    """
    Assignment model - assignments for courses
    """
    course = models.ForeignKey(
        'courses.Course',
        on_delete=models.CASCADE,
        related_name='assignments'
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    due_date = models.DateTimeField()
    max_score = models.IntegerField(default=100)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Assignment'
        verbose_name_plural = 'Assignments'
    
    def __str__(self):
        return f"{self.title} - {self.course.title}"
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving assignment: {self.title}")
        super().save(*args, **kwargs)


class Submission(models.Model):
    """
    Submission model - student assignment submissions
    """
    STATUS_PENDING = 'pending'
    STATUS_APPROVED = 'approved'
    STATUS_REJECTED = 'rejected'
    
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_APPROVED, 'Approved'),
        (STATUS_REJECTED, 'Rejected'),
    ]
    
    assignment = models.ForeignKey(
        Assignment,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='submissions'
    )
    content = models.TextField(help_text="Submission content or answer")
    file = models.FileField(upload_to='submissions/', blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_PENDING
    )
    score = models.IntegerField(null=True, blank=True)
    
    # Curator feedback
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='reviewed_submissions'
    )
    feedback = models.TextField(blank=True, null=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)
    
    submitted_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['assignment', 'student']
        ordering = ['-submitted_at']
        verbose_name = 'Submission'
        verbose_name_plural = 'Submissions'
    
    def __str__(self):
        return f"{self.student.username} - {self.assignment.title}"
    
    def is_pending(self):
        """Check if submission is pending review"""
        return self.status == self.STATUS_PENDING
    
    def is_approved(self):
        """Check if submission is approved"""
        return self.status == self.STATUS_APPROVED
    
    def is_rejected(self):
        """Check if submission is rejected"""
        return self.status == self.STATUS_REJECTED
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving submission: {self.student.username} for {self.assignment.title}, status: {self.status}")
        super().save(*args, **kwargs)
