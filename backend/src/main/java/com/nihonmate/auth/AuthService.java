package com.nihonmate.auth;

import com.nihonmate.common.ApiException;
import com.nihonmate.config.AppProperties;
import com.nihonmate.user.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    public record TokenPair(String accessToken, String refreshToken, long expiresInSeconds) {}

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository users;
    private final UserProfileRepository profiles;
    private final UserPreferencesRepository prefs;
    private final RefreshTokenRepository refreshTokens;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final long refreshTtlDays;

    public AuthService(UserRepository users, UserProfileRepository profiles, UserPreferencesRepository prefs,
                       RefreshTokenRepository refreshTokens, PasswordEncoder encoder, JwtService jwt,
                       AppProperties props) {
        this.users = users; this.profiles = profiles; this.prefs = prefs;
        this.refreshTokens = refreshTokens; this.encoder = encoder; this.jwt = jwt;
        this.refreshTtlDays = props.jwt().refreshTtlDays();
    }

    @Transactional
    public TokenPair register(String email, String password, String displayName) {
        String normalized = email.trim().toLowerCase();
        if (users.existsByEmailIgnoreCase(normalized)) {
            throw new ApiException(HttpStatus.CONFLICT, "EMAIL_TAKEN", "An account with this email already exists.");
        }
        User user = users.save(new User(normalized, encoder.encode(password)));
        profiles.save(new UserProfile(user.getId(), displayName.trim()));
        prefs.save(new UserPreferences(user.getId()));
        return issue(user);
    }

    @Transactional
    public TokenPair login(String email, String password) {
        User user = users.findByEmailIgnoreCase(email.trim())
            .filter(User::isEnabled)
            .filter(u -> encoder.matches(password, u.getPasswordHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "BAD_CREDENTIALS", "Email or password is incorrect."));
        user.markLogin();
        return issue(user);
    }

    /** Refresh tokens rotate: the presented token is revoked and a new pair is issued. */
    @Transactional
    public TokenPair refresh(String presented) {
        RefreshToken stored = refreshTokens.findByTokenHash(hash(presented))
            .filter(t -> !t.isRevoked() && t.getExpiresAt().isAfter(Instant.now()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "REFRESH_INVALID", "Your session expired. Please sign in again."));
        stored.revoke();
        User user = users.findById(stored.getUserId()).filter(User::isEnabled)
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "REFRESH_INVALID", "Your session expired. Please sign in again."));
        return issue(user);
    }

    @Transactional
    public void logout(String presented) {
        refreshTokens.findByTokenHash(hash(presented)).ifPresent(RefreshToken::revoke);
    }

    private TokenPair issue(User user) {
        byte[] raw = new byte[48];
        RANDOM.nextBytes(raw);
        String refresh = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        refreshTokens.save(new RefreshToken(user.getId(), hash(refresh), Instant.now().plus(refreshTtlDays, ChronoUnit.DAYS)));
        String access = jwt.createAccessToken(user.getId(), user.getEmail(), user.getRole());
        return new TokenPair(access, refresh, jwt.accessTtlSeconds());
    }

    static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
