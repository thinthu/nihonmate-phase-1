package com.nihonmate.user;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_preferences")
public class UserPreferences {
    @Id @Column(name = "user_id") private UUID userId;
    @Column(name = "interface_language", nullable = false) private String interfaceLanguage = "en";
    @Column(nullable = false) private String theme = "system";
    @Column(name = "save_history", nullable = false) private boolean saveHistory = true;
    @Column(name = "allow_location_history", nullable = false) private boolean allowLocationHistory = false;
    @Column(name = "save_audio", nullable = false) private boolean saveAudio = false;
    @Column(name = "save_images", nullable = false) private boolean saveImages = false;
    @Column(name = "share_anonymous_analytics", nullable = false) private boolean shareAnonymousAnalytics = true;
    @Column(name = "updated_at", nullable = false) private Instant updatedAt = Instant.now();

    protected UserPreferences() {}
    public UserPreferences(UUID userId) { this.userId = userId; }

    public String getInterfaceLanguage() { return interfaceLanguage; }
    public String getTheme() { return theme; }
    public boolean isSaveHistory() { return saveHistory; }
    public boolean isAllowLocationHistory() { return allowLocationHistory; }
    public boolean isSaveAudio() { return saveAudio; }
    public boolean isSaveImages() { return saveImages; }
    public boolean isShareAnonymousAnalytics() { return shareAnonymousAnalytics; }

    public void update(String lang, String theme, Boolean saveHistory, Boolean locationHistory,
                       Boolean saveAudio, Boolean saveImages, Boolean analytics) {
        if (lang != null) this.interfaceLanguage = lang;
        if (theme != null) this.theme = theme;
        if (saveHistory != null) this.saveHistory = saveHistory;
        if (locationHistory != null) this.allowLocationHistory = locationHistory;
        if (saveAudio != null) this.saveAudio = saveAudio;
        if (saveImages != null) this.saveImages = saveImages;
        if (analytics != null) this.shareAnonymousAnalytics = analytics;
        this.updatedAt = Instant.now();
    }
}
