package com.nihonmate.user;

import com.nihonmate.common.ApiException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class UserController {
    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final UserPreferencesRepository prefs;

    public UserController(UserRepository users, UserProfileRepository profiles, UserPreferencesRepository prefs) {
        this.users = users; this.profiles = profiles; this.prefs = prefs;
    }

    public record MeResponse(UUID id, String email, String role, String displayName, String nativeLanguage,
                             String jlptLevel, PreferencesDto preferences) {}
    public record PreferencesDto(String interfaceLanguage, String theme, boolean saveHistory,
                                 boolean allowLocationHistory, boolean saveAudio, boolean saveImages,
                                 boolean shareAnonymousAnalytics) {}
    public record UpdateProfileRequest(
        @Size(min = 1, max = 80) String displayName,
        @Pattern(regexp = "ja|en|my") String nativeLanguage,
        @Pattern(regexp = "BEGINNER|N5|N4|N3|N2|N1|ADVANCED") String jlptLevel) {}
    public record UpdatePreferencesRequest(
        @Pattern(regexp = "ja|en|my") String interfaceLanguage,
        @Pattern(regexp = "light|dark|system") String theme,
        Boolean saveHistory, Boolean allowLocationHistory, Boolean saveAudio, Boolean saveImages,
        Boolean shareAnonymousAnalytics) {}

    @GetMapping
    @Transactional(readOnly = true)
    public MeResponse me(@AuthenticationPrincipal UUID userId) {
        return build(userId);
    }

    @PatchMapping("/profile")
    @Transactional
    public MeResponse updateProfile(@AuthenticationPrincipal UUID userId, @Valid @RequestBody UpdateProfileRequest r) {
        profiles.findById(userId).orElseThrow(() -> notFound()).update(r.displayName(), r.nativeLanguage(), r.jlptLevel());
        return build(userId);
    }

    @PatchMapping("/preferences")
    @Transactional
    public MeResponse updatePreferences(@AuthenticationPrincipal UUID userId, @Valid @RequestBody UpdatePreferencesRequest r) {
        prefs.findById(userId).orElseThrow(() -> notFound()).update(r.interfaceLanguage(), r.theme(),
            r.saveHistory(), r.allowLocationHistory(), r.saveAudio(), r.saveImages(), r.shareAnonymousAnalytics());
        return build(userId);
    }

    /** Permanently deletes the account and (via ON DELETE CASCADE) all personal data. */
    @DeleteMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void deleteAccount(@AuthenticationPrincipal UUID userId) {
        users.deleteById(userId);
    }

    private MeResponse build(UUID userId) {
        User u = users.findById(userId).orElseThrow(() -> notFound());
        UserProfile p = profiles.findById(userId).orElseThrow(() -> notFound());
        UserPreferences f = prefs.findById(userId).orElseThrow(() -> notFound());
        return new MeResponse(u.getId(), u.getEmail(), u.getRole(), p.getDisplayName(), p.getNativeLanguage(),
            p.getJlptLevel(), new PreferencesDto(f.getInterfaceLanguage(), f.getTheme(), f.isSaveHistory(),
            f.isAllowLocationHistory(), f.isSaveAudio(), f.isSaveImages(), f.isShareAnonymousAnalytics()));
    }

    private static ApiException notFound() {
        return new ApiException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Account not found.");
    }
}
