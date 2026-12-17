package com.nihonmate.auth;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.nihonmate.common.ApiException;
import com.nihonmate.config.AppProperties;
import com.nihonmate.user.*;
import java.time.Instant;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

class AuthServiceTest {
    UserRepository users = mock(UserRepository.class);
    UserProfileRepository profiles = mock(UserProfileRepository.class);
    UserPreferencesRepository prefs = mock(UserPreferencesRepository.class);
    RefreshTokenRepository tokens = mock(RefreshTokenRepository.class);
    BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(4);
    AuthService service;

    @BeforeEach
    void setUp() {
        AppProperties props = new AppProperties(new AppProperties.Jwt("0123456789abcdef0123456789abcdef", 30, 14), null, null, null);
        service = new AuthService(users, profiles, prefs, tokens, encoder, new JwtService(props), props);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(users.existsByEmailIgnoreCase("a@b.jp")).thenReturn(true);
        ApiException e = assertThrows(ApiException.class, () -> service.register("A@b.jp ", "password1", "Aye"));
        assertEquals("EMAIL_TAKEN", e.code());
        verify(users, never()).save(any());
    }

    @Test
    void registerHashesPasswordAndIssuesTokens() {
        when(users.existsByEmailIgnoreCase("a@b.jp")).thenReturn(false);
        when(users.save(any(User.class))).thenAnswer(i -> i.getArgument(0));
        var pair = service.register("a@b.jp", "password1", "Aye");
        assertNotNull(pair.accessToken());
        assertNotNull(pair.refreshToken());
        verify(users).save(argThat(u -> !u.getPasswordHash().equals("password1") && encoder.matches("password1", u.getPasswordHash())));
        verify(profiles).save(any(UserProfile.class));
        verify(prefs).save(any(UserPreferences.class));
    }

    @Test
    void loginFailsWithWrongPasswordUsingGenericError() {
        User u = new User("a@b.jp", encoder.encode("password1"));
        when(users.findByEmailIgnoreCase("a@b.jp")).thenReturn(Optional.of(u));
        ApiException e = assertThrows(ApiException.class, () -> service.login("a@b.jp", "wrong-password"));
        assertEquals("BAD_CREDENTIALS", e.code());
    }

    @Test
    void loginFailsForUnknownUserWithSameError() {
        when(users.findByEmailIgnoreCase(any())).thenReturn(Optional.empty());
        assertEquals("BAD_CREDENTIALS", assertThrows(ApiException.class, () -> service.login("x@y.jp", "whatever1")).code());
    }

    @Test
    void refreshRejectsRevokedAndExpiredTokens() {
        RefreshToken revoked = new RefreshToken(java.util.UUID.randomUUID(), "h", Instant.now().plusSeconds(60));
        revoked.revoke();
        when(tokens.findByTokenHash(any())).thenReturn(Optional.of(revoked));
        assertEquals("REFRESH_INVALID", assertThrows(ApiException.class, () -> service.refresh("t")).code());

        RefreshToken expired = new RefreshToken(java.util.UUID.randomUUID(), "h", Instant.now().minusSeconds(60));
        when(tokens.findByTokenHash(any())).thenReturn(Optional.of(expired));
        assertEquals("REFRESH_INVALID", assertThrows(ApiException.class, () -> service.refresh("t")).code());
    }
}
