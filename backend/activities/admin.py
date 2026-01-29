from django.contrib import admin
from .models import Activity, ActivityRegistration


@admin.register(Activity)
class ActivityAdmin(admin.ModelAdmin):
    """Admin configuration for Activity model"""
    list_display = ['title', 'start_date', 'end_date', 'max_participants', 'is_active', 'created_by', 'created_at']
    list_filter = ['is_active', 'start_date', 'created_at']
    search_fields = ['title', 'description', 'created_by__username']
    ordering = ['-created_at']
    readonly_fields = ['created_at', 'updated_at']
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'created_by')
        }),
        ('Schedule', {
            'fields': ('start_date', 'end_date')
        }),
        ('Settings', {
            'fields': ('max_participants', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )


@admin.register(ActivityRegistration)
class ActivityRegistrationAdmin(admin.ModelAdmin):
    """Admin configuration for ActivityRegistration model"""
    list_display = ['user', 'activity', 'status', 'registered_at']
    list_filter = ['status', 'registered_at']
    search_fields = ['user__username', 'activity__title']
    ordering = ['-registered_at']
    readonly_fields = ['registered_at', 'updated_at']
    
    fieldsets = (
        ('Registration Info', {
            'fields': ('user', 'activity', 'status')
        }),
        ('Timestamps', {
            'fields': ('registered_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
