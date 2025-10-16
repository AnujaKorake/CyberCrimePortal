from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Incident, EvidenceFile, GameProgress, GameScore, Achievement, Leaderboard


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


# Gamified Learning Admin

@admin.register(GameProgress)
class GameProgressAdmin(admin.ModelAdmin):
    """Admin configuration for Game Progress"""
    
    list_display = ['user', 'game_type', 'total_score', 'high_score', 'games_played', 
                    'games_won', 'level', 'experience_points', 'last_played']
    list_filter = ['game_type', 'level', 'created_at', 'last_played']
    search_fields = ['user__email', 'user__name']
    readonly_fields = ['created_at', 'updated_at', 'last_played']
    ordering = ['-total_score', '-level']
    
    fieldsets = (
        ('User & Game', {
            'fields': ('user', 'game_type')
        }),
        ('Scores', {
            'fields': ('total_score', 'high_score', 'games_played', 'games_won')
        }),
        ('Progress', {
            'fields': ('level', 'experience_points', 'badges_earned')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'last_played'),
            'classes': ('collapse',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('user')


@admin.register(GameScore)
class GameScoreAdmin(admin.ModelAdmin):
    """Admin configuration for Game Scores"""
    
    list_display = ['user', 'game_type', 'score', 'accuracy', 'difficulty_level', 
                    'time_taken', 'streak', 'created_at']
    list_filter = ['game_type', 'difficulty_level', 'created_at']
    search_fields = ['user__email', 'user__name']
    readonly_fields = ['created_at']
    ordering = ['-created_at', '-score']
    
    fieldsets = (
        ('Game Info', {
            'fields': ('user', 'game_type', 'difficulty_level')
        }),
        ('Performance', {
            'fields': ('score', 'correct_answers', 'total_questions', 'accuracy', 
                      'time_taken', 'streak', 'bonus_points')
        }),
        ('Timestamp', {
            'fields': ('created_at',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('user')


@admin.register(Achievement)
class AchievementAdmin(admin.ModelAdmin):
    """Admin configuration for Achievements"""
    
    list_display = ['user', 'badge_name', 'badge_type', 'game_type', 'earned_at']
    list_filter = ['badge_type', 'game_type', 'earned_at']
    search_fields = ['user__email', 'user__name', 'badge_name']
    readonly_fields = ['earned_at']
    ordering = ['-earned_at']
    
    fieldsets = (
        ('Achievement Info', {
            'fields': ('user', 'badge_name', 'badge_type', 'game_type')
        }),
        ('Details', {
            'fields': ('description', 'icon')
        }),
        ('Timestamp', {
            'fields': ('earned_at',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('user')


@admin.register(Leaderboard)
class LeaderboardAdmin(admin.ModelAdmin):
    """Admin configuration for Leaderboard"""
    
    list_display = ['rank', 'user', 'game_type', 'total_score', 'weekly_score', 
                    'monthly_score', 'updated_at']
    list_filter = ['game_type', 'updated_at']
    search_fields = ['user__email', 'user__name']
    readonly_fields = ['updated_at']
    ordering = ['game_type', 'rank']
    
    fieldsets = (
        ('Ranking Info', {
            'fields': ('user', 'game_type', 'rank')
        }),
        ('Scores', {
            'fields': ('total_score', 'weekly_score', 'monthly_score')
        }),
        ('Timestamp', {
            'fields': ('updated_at',)
        }),
    )
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        return qs.select_related('user')

