from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Incident, EvidenceFile


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    """Admin configuration for User model"""
    
    list_display = ['email', 'name', 'phone', 'is_active', 'is_staff', 'created_at']
    list_filter = ['is_active', 'is_staff', 'email_notifications', 'sms_notifications', 'created_at']
    search_fields = ['email', 'name', 'phone']
    ordering = ['-created_at']
    
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal info', {'fields': ('name', 'phone')}),
        ('Notifications', {'fields': ('email_notifications', 'sms_notifications')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser')}),
        ('Important dates', {'fields': ('last_login', 'created_at', 'updated_at')}),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'name', 'phone', 'password1', 'password2'),
        }),
    )
    
    readonly_fields = ['created_at', 'updated_at', 'last_login']


class EvidenceFileInline(admin.TabularInline):
    """Inline admin for evidence files"""
    model = EvidenceFile
    extra = 0
    readonly_fields = ['file_name', 'file_size', 'file_type', 'uploaded_at']
    fields = ['file', 'file_name', 'file_size', 'file_type', 'uploaded_at']


@admin.register(Incident)
class IncidentAdmin(admin.ModelAdmin):
    """Admin configuration for Incident model"""
    
    list_display = ['case_id', 'title', 'user', 'type', 'priority', 'status', 'incident_date', 'created_at']
    list_filter = ['status', 'type', 'priority', 'incident_date', 'created_at']
    search_fields = ['case_id', 'title', 'description', 'user__email', 'user__name']
    readonly_fields = ['case_id', 'created_at', 'updated_at']
    ordering = ['-created_at']
    
    fieldsets = (
        ('Case Information', {
            'fields': ('case_id', 'user', 'status')
        }),
        ('Incident Details', {
            'fields': ('title', 'description', 'type', 'priority', 'incident_date')
        }),
        ('Additional Information', {
            'fields': ('suspect_details', 'financial_details'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    inlines = [EvidenceFileInline]
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        qs = super().get_queryset(request)
        return qs.select_related('user')


@admin.register(EvidenceFile)
class EvidenceFileAdmin(admin.ModelAdmin):
    """Admin configuration for Evidence File model"""
    
    list_display = ['file_name', 'incident', 'file_type', 'file_size', 'uploaded_at']
    list_filter = ['file_type', 'uploaded_at']
    search_fields = ['file_name', 'incident__case_id']
    readonly_fields = ['file_name', 'file_size', 'file_type', 'uploaded_at']
    ordering = ['-uploaded_at']
    
    def get_queryset(self, request):
        """Optimize queryset with select_related"""
        qs = super().get_queryset(request)
        return qs.select_related('incident', 'incident__user')

