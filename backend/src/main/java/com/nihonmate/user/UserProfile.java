package com.nihonmate.user;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    @Id @Column(name = "user_id") private UUID userId;
    @Column(name = "display_name", nullable = false) private String displayName;
    @Column(name = "avatar_url") private String avatarUrl;
    @Column(name = "native_language", nullable = false) private String nativeLanguage = "my";
    @Column(name = "jlpt_level", nullable = false) private String jlptLevel = "BEGINNER";
    @Column(name = "created_at", nullable = false, updatable = false) private Instant createdAt = Instant.now();
    @Column(name = "updated_at", nullable = false) private Instant updatedAt = Instant.now();

    protected UserProfile() {}
    public UserProfile(UUID userId, String displayName) { this.userId = userId; this.displayName = displayName; }

    public UUID getUserId() { return userId; }
    public String getDisplayName() { return displayName; }
    public String getAvatarUrl() { return avatarUrl; }
    public String getNativeLanguage() { return nativeLanguage; }
    public String getJlptLevel() { return jlptLevel; }

    public void update(String displayName, String nativeLanguage, String jlptLevel) {
        if (displayName != null) this.displayName = displayName;
        if (nativeLanguage != null) this.nativeLanguage = nativeLanguage;
        if (jlptLevel != null) this.jlptLevel = jlptLevel;
        this.updatedAt = Instant.now();
    }
}
