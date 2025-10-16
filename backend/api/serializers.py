from rest_framework import serializers
from .models import User, Incident, EvidenceFile, GameProgress, GameScore, Achievement, Leaderboard
import json


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    
    class Meta:
        model = User
        fields = ['user_id', 'name', 'email', 'phone', 'email_notifications', 'sms_notifications', 'created_at']
        read_only_fields = ['user_id', 'created_at']


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer for user registration"""
    
    password = serializers.CharField(write_only=True, min_length=6)
    
    class Meta:
        model = User
        fields = ['name', 'email', 'phone', 'password', 'email_notifications', 'sms_notifications']
    
    def create(self, validated_data):
        """Create a new user with encrypted password"""
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            name=validated_data['name'],
            phone=validated_data['phone'],
            email_notifications=validated_data.get('email_notifications', True),
            sms_notifications=validated_data.get('sms_notifications', False)
        )
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer for user login"""
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)


class EvidenceFileSerializer(serializers.ModelSerializer):
    """Serializer for Evidence Files"""
    
    class Meta:
        model = EvidenceFile
        fields = ['file_id', 'file', 'file_name', 'file_size', 'file_type', 'uploaded_at']
        read_only_fields = ['file_id', 'uploaded_at']


class IncidentSerializer(serializers.ModelSerializer):
    """Serializer for Incident model"""
    
    evidence_files = EvidenceFileSerializer(many=True, read_only=True)
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Incident
        fields = [
            'incident_id', 'case_id', 'user', 'user_name', 'user_email',
            'title', 'description', 'type', 'priority', 'status',
            'incident_date', 'suspect_details', 'financial_details',
            'evidence_files', 'created_at', 'updated_at'
        ]
        read_only_fields = ['incident_id', 'case_id', 'user', 'status', 'created_at', 'updated_at']
    
    def validate_suspect_details(self, value):
        """Ensure suspect_details is a valid dict"""
        if value and not isinstance(value, dict):
            try:
                value = json.loads(value) if isinstance(value, str) else value
            except (json.JSONDecodeError, ValueError):
                raise serializers.ValidationError("Invalid JSON format for suspect_details")
        return value or {}
    
    def validate_financial_details(self, value):
        """Ensure financial_details is a valid dict"""
        if value and not isinstance(value, dict):
            try:
                value = json.loads(value) if isinstance(value, str) else value
            except (json.JSONDecodeError, ValueError):
                raise serializers.ValidationError("Invalid JSON format for financial_details")
        return value or {}


class IncidentCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating incidents with base64 image support"""
    
    evidence_files = serializers.ListField(
        child=serializers.DictField(),
        write_only=True,
        required=False,
        allow_empty=True
    )
    suspect_details = serializers.JSONField(required=False, allow_null=True)
    financial_details = serializers.JSONField(required=False, allow_null=True)
    
    class Meta:
        model = Incident
        fields = [
            'title', 'description', 'type', 'priority', 'incident_date',
            'suspect_details', 'financial_details', 'evidence_files'
        ]
    
    def validate(self, data):
        """Validate the input data"""
        # Parse JSON fields if they come as strings
        if 'suspect_details' in data and isinstance(data['suspect_details'], str):
            try:
                data['suspect_details'] = json.loads(data['suspect_details'])
            except (json.JSONDecodeError, ValueError):
                data['suspect_details'] = {}
        
        if 'financial_details' in data and isinstance(data['financial_details'], str):
            try:
                data['financial_details'] = json.loads(data['financial_details'])
            except (json.JSONDecodeError, ValueError):
                data['financial_details'] = {}
        
        return data
    
    def create(self, validated_data):
        """Create incident with base64 encoded evidence files"""
        import base64
        from django.core.files.base import ContentFile
        import uuid as uuid_lib
        import traceback
        
        evidence_files_data = validated_data.pop('evidence_files', [])
        
        # Create the incident first (this generates case_id)
        incident = Incident.objects.create(**validated_data)
        
        print(f"\n{'='*60}")
        print(f"Created incident: {incident.case_id}")
        print(f"Processing {len(evidence_files_data)} evidence file(s)...")
        print(f"{'='*60}\n")
        
        # Create evidence file records from base64 data
        for index, file_data in enumerate(evidence_files_data):
            try:
                print(f"Processing file {index + 1}:")
                print(f"  File data keys: {file_data.keys()}")
                
                # Extract base64 data
                base64_string = file_data.get('data', '')
                file_name = file_data.get('name', f'evidence_{uuid_lib.uuid4().hex[:8]}.jpg')
                file_type = file_data.get('type', 'image/jpeg')
                file_size = file_data.get('size', 0)
                
                print(f"  Name: {file_name}")
                print(f"  Type: {file_type}")
                print(f"  Original size: {file_size} bytes")
                print(f"  Base64 length: {len(base64_string)} chars")
                
                if not base64_string:
                    print(f"  ❌ ERROR: No base64 data found!")
                    continue
                
                # Remove data URL prefix if present (e.g., "data:image/png;base64,")
                if ',' in base64_string:
                    base64_string = base64_string.split(',')[1]
                    print(f"  Removed data URL prefix, new length: {len(base64_string)}")
                
                # Decode base64 to binary
                file_content = base64.b64decode(base64_string)
                print(f"  Decoded to {len(file_content)} bytes")
                
                # Create Django file object
                django_file = ContentFile(file_content, name=file_name)
                
                # Save evidence file
                evidence_file = EvidenceFile.objects.create(
                    incident=incident,
                    file=django_file,
                    file_name=file_name,
                    file_size=len(file_content),
                    file_type=file_type
                )
                print(f"  ✅ SUCCESS: Saved as {evidence_file.file.name}")
                
            except Exception as e:
                print(f"  ❌ ERROR saving file {index + 1}: {str(e)}")
                traceback.print_exc()
                # Continue with other files even if one fails
                continue
        
        print(f"\n{'='*60}")
        print(f"Finished processing evidence files for {incident.case_id}")
        print(f"{'='*60}\n")
        
        return incident


# Gamified Learning Serializers

class GameProgressSerializer(serializers.ModelSerializer):
    """Serializer for GameProgress model"""
    
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    win_rate = serializers.SerializerMethodField()
    
    class Meta:
        model = GameProgress
        fields = [
            'progress_id', 'user', 'user_name', 'user_email', 'game_type',
            'total_score', 'high_score', 'games_played', 'games_won', 'win_rate',
            'badges_earned', 'level', 'experience_points',
            'created_at', 'updated_at', 'last_played'
        ]
        read_only_fields = ['progress_id', 'user', 'created_at', 'updated_at']
    
    def get_win_rate(self, obj):
        if obj.games_played == 0:
            return 0
        return round((obj.games_won / obj.games_played) * 100, 2)


class GameScoreSerializer(serializers.ModelSerializer):
    """Serializer for GameScore model"""
    
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = GameScore
        fields = [
            'score_id', 'user', 'user_name', 'game_type', 'score',
            'time_taken', 'difficulty_level', 'correct_answers',
            'total_questions', 'accuracy', 'streak', 'bonus_points',
            'created_at'
        ]
        read_only_fields = ['score_id', 'user', 'created_at']


class GameScoreCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating game scores"""
    
    class Meta:
        model = GameScore
        fields = [
            'game_type', 'score', 'time_taken', 'difficulty_level',
            'correct_answers', 'total_questions', 'accuracy',
            'streak', 'bonus_points'
        ]
    
    def validate(self, data):
        # Calculate accuracy if not provided
        if data.get('total_questions', 0) > 0 and 'accuracy' not in data:
            data['accuracy'] = round((data.get('correct_answers', 0) / data['total_questions']) * 100, 2)
        return data


class AchievementSerializer(serializers.ModelSerializer):
    """Serializer for Achievement model"""
    
    user_name = serializers.CharField(source='user.name', read_only=True)
    
    class Meta:
        model = Achievement
        fields = [
            'achievement_id', 'user', 'user_name', 'badge_name',
            'badge_type', 'game_type', 'description', 'icon', 'earned_at'
        ]
        read_only_fields = ['achievement_id', 'user', 'earned_at']


class LeaderboardSerializer(serializers.ModelSerializer):
    """Serializer for Leaderboard model"""
    
    user_name = serializers.CharField(source='user.name', read_only=True)
    user_email = serializers.CharField(source='user.email', read_only=True)
    
    class Meta:
        model = Leaderboard
        fields = [
            'leaderboard_id', 'user', 'user_name', 'user_email',
            'game_type', 'total_score', 'rank',
            'weekly_score', 'monthly_score', 'updated_at'
        ]
        read_only_fields = ['leaderboard_id', 'rank', 'updated_at']

