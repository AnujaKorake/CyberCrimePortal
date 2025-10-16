from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
import uuid
import os


class UserManager(BaseUserManager):
    """Custom user manager for email-based authentication"""
    
    def create_user(self, email, password=None, **extra_fields):
        """Create and return a regular user"""
        if not email:
            raise ValueError('User must have an email address')
        
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, email, password=None, **extra_fields):
        """Create and return a superuser"""
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """Custom User model with email as username"""
    
    user_id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True, max_length=255)
    phone = models.CharField(max_length=20)
    email_notifications = models.BooleanField(default=True)
    sms_notifications = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Required for Django admin
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    
    objects = UserManager()
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['name', 'phone']
    
    class Meta:
        db_table = 'users'
        ordering = ['-created_at']
    
    def __str__(self):
        return self.email


def evidence_file_path(instance, filename):
    """Generate file path for evidence files"""
    ext = filename.split('.')[-1]
    filename = f"{uuid.uuid4()}.{ext}"
    return os.path.join('evidence', instance.case_id, filename)


class Incident(models.Model):
    """Model for cyber crime incidents/reports"""
    
    # Status choices
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
        ('rejected', 'Rejected'),
    ]
    
    # Type choices
    TYPE_CHOICES = [
        ('phishing', 'Phishing Attack'),
        ('fraud', 'Financial Fraud'),
        ('theft', 'Data Theft'),
        ('harassment', 'Cyber Harassment'),
        ('malware', 'Malware Infection'),
        ('hacking', 'Unauthorized Access'),
        ('social_engineering', 'Social Engineering'),
        ('other', 'Other Cyber Crime'),
    ]
    
    # Priority/Urgency choices
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('critical', 'Critical'),
    ]
    
    incident_id = models.AutoField(primary_key=True)
    case_id = models.CharField(max_length=50, unique=True, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='incidents')
    
    # Basic information
    title = models.CharField(max_length=255)
    description = models.TextField()
    type = models.CharField(max_length=50, choices=TYPE_CHOICES, default='other')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    incident_date = models.DateField()
    
    # Additional details (stored as JSON)
    suspect_details = models.JSONField(null=True, blank=True, default=dict)
    financial_details = models.JSONField(null=True, blank=True, default=dict)
    
    # Metadata
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'incidents'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['case_id']),
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['status', '-created_at']),
        ]
    
    def save(self, *args, **kwargs):
        """Generate case_id if not exists"""
        if not self.case_id:
            # Generate a unique case ID
            import time
            timestamp = str(int(time.time() * 1000))[-8:]
            random_str = str(uuid.uuid4())[:8].upper()
            self.case_id = f"CS-{timestamp}-{random_str}"
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.case_id} - {self.title}"


class EvidenceFile(models.Model):
    """Model for evidence files attached to incidents"""
    
    file_id = models.AutoField(primary_key=True)
    incident = models.ForeignKey(Incident, on_delete=models.CASCADE, related_name='evidence_files')
    file = models.FileField(upload_to=evidence_file_path)
    file_name = models.CharField(max_length=255)
    file_size = models.IntegerField()  # Size in bytes
    file_type = models.CharField(max_length=100)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'evidence_files'
        ordering = ['-uploaded_at']
    
    def __str__(self):
        return f"{self.file_name} - {self.incident.case_id}"


# Gamified Learning Models

class GameProgress(models.Model):
    """Track user's overall game progress and achievements"""
    
    GAME_TYPES = [
        ('phishing_detective', 'Phishing Detective'),
        ('password_guardian', 'Password Guardian'),
        ('scenario_survivor', 'Cyber Scenario Survivor'),
    ]
    
    progress_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='game_progress')
    game_type = models.CharField(max_length=50, choices=GAME_TYPES)
    
    # Scores and stats
    total_score = models.IntegerField(default=0)
    high_score = models.IntegerField(default=0)
    games_played = models.IntegerField(default=0)
    games_won = models.IntegerField(default=0)
    
    # Achievements
    badges_earned = models.JSONField(default=list)  # List of badge IDs
    level = models.IntegerField(default=1)
    experience_points = models.IntegerField(default=0)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    last_played = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'game_progress'
        unique_together = ['user', 'game_type']
        ordering = ['-updated_at']
        indexes = [
            models.Index(fields=['user', 'game_type']),
            models.Index(fields=['-total_score']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.game_type}"


class GameScore(models.Model):
    """Individual game session scores"""
    
    score_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='game_scores')
    game_type = models.CharField(max_length=50, choices=GameProgress.GAME_TYPES)
    
    score = models.IntegerField()
    time_taken = models.IntegerField(null=True, blank=True)  # In seconds
    difficulty_level = models.CharField(max_length=20, default='beginner')
    
    # Game-specific data
    correct_answers = models.IntegerField(default=0)
    total_questions = models.IntegerField(default=0)
    accuracy = models.DecimalField(max_digits=5, decimal_places=2, default=0)  # Percentage
    
    # Additional stats
    streak = models.IntegerField(default=0)
    bonus_points = models.IntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'game_scores'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', '-created_at']),
            models.Index(fields=['game_type', '-score']),
        ]
    
    def __str__(self):
        return f"{self.user.email} - {self.game_type} - {self.score}"


class Achievement(models.Model):
    """Badges and achievements earned by users"""
    
    achievement_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='achievements')
    
    badge_name = models.CharField(max_length=100)
    badge_type = models.CharField(max_length=50)  # e.g., 'bronze', 'silver', 'gold', 'master'
    game_type = models.CharField(max_length=50, choices=GameProgress.GAME_TYPES)
    
    description = models.TextField()
    icon = models.CharField(max_length=50)  # Icon identifier
    
    earned_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'achievements'
        ordering = ['-earned_at']
        unique_together = ['user', 'badge_name', 'game_type']
    
    def __str__(self):
        return f"{self.user.email} - {self.badge_name}"


class Leaderboard(models.Model):
    """Aggregated leaderboard data for efficient querying"""
    
    leaderboard_id = models.AutoField(primary_key=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='leaderboard_entries')
    game_type = models.CharField(max_length=50, choices=GameProgress.GAME_TYPES)
    
    total_score = models.IntegerField(default=0)
    rank = models.IntegerField(default=0)
    
    # Period-based rankings
    weekly_score = models.IntegerField(default=0)
    monthly_score = models.IntegerField(default=0)
    
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'leaderboard'
        unique_together = ['user', 'game_type']
        ordering = ['-total_score']
        indexes = [
            models.Index(fields=['game_type', '-total_score']),
            models.Index(fields=['game_type', '-weekly_score']),
            models.Index(fields=['game_type', '-monthly_score']),
        ]
    
    def __str__(self):
        return f"#{self.rank} - {self.user.name} - {self.game_type}"
