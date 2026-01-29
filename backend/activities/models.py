from django.db import models
from django.conf import settings
import logging

logger = logging.getLogger(__name__)


class Activity(models.Model):
    """
    Activity model - users can register and participate in activities
    """
    title = models.CharField(max_length=200)
    description = models.TextField()
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    max_participants = models.IntegerField(default=0, help_text="0 means unlimited")
    is_active = models.BooleanField(default=True)
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='created_activities'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Activity'
        verbose_name_plural = 'Activities'
    
    def __str__(self):
        return self.title
    
    def is_full(self):
        """Check if activity has reached max participants"""
        if self.max_participants == 0:
            return False
        return self.registrations.count() >= self.max_participants
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving activity: {self.title}")
        super().save(*args, **kwargs)


class ActivityRegistration(models.Model):
    """
    Registration model - tracks user registrations for activities
    """
    STATUS_PENDING = 'pending'
    STATUS_APPROVED = 'approved'
    STATUS_REJECTED = 'rejected'
    
    STATUS_CHOICES = [
        (STATUS_PENDING, 'Pending'),
        (STATUS_APPROVED, 'Approved'),
        (STATUS_REJECTED, 'Rejected'),
    ]
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='activity_registrations'
    )
    activity = models.ForeignKey(
        Activity,
        on_delete=models.CASCADE,
        related_name='registrations'
    )
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default=STATUS_APPROVED
    )
    registered_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['user', 'activity']
        ordering = ['-registered_at']
        verbose_name = 'Activity Registration'
        verbose_name_plural = 'Activity Registrations'
    
    def __str__(self):
        return f"{self.user.username} - {self.activity.title}"
    
    def save(self, *args, **kwargs):
        logger.info(f"Saving registration: {self.user.username} for {self.activity.title}")
        super().save(*args, **kwargs)
