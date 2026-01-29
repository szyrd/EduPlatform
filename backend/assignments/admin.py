from django.contrib import admin
from .models import Assignment, Submission


@admin.register(Assignment)
class AssignmentAdmin(admin.ModelAdmin):
    """Admin configuration for Assignment model"""
    list_display = ['title', 'course', 'due_date', 'max_score', 'is_active', 'created_at']
    list_filter = ['is_active', 'due_date', 'created_at']
    search_fields = ['title', 'description', 'course__title']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('course', 'title', 'description')
        }),
        ('Settings', {
            'fields': ('due_date', 'max_score', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(Submission)
class SubmissionAdmin(admin.ModelAdmin):
    """Admin configuration for Submission model"""
    list_display = ['student', 'assignment', 'status', 'score', 'reviewed_by', 'submitted_at']
    list_filter = ['status', 'submitted_at', 'reviewed_at']
    search_fields = ['student__username', 'assignment__title', 'reviewed_by__username']
    ordering = ['-submitted_at']
    readonly_fields = ['submitted_at', 'updated_at']
    
    fieldsets = (
        ('Submission Info', {
            'fields': ('assignment', 'student', 'content', 'file')
        }),
        ('Review', {
            'fields': ('status', 'score', 'feedback', 'reviewed_by', 'reviewed_at')
        }),
        ('Timestamps', {
            'fields': ('submitted_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
