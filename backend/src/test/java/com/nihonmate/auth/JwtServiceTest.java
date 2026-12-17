package com.nihonmate.auth;

import static org.junit.jupiter.api.Assertions.*;

import com.nihonmate.config.AppProperties;
import java.util.UUID;
import org.junit.jupiter.api.Test;

class JwtServiceTest {
    private static JwtService service(String secret, long ttlMinutes) {
        return new JwtService(new AppProperties(new AppProperties.Jwt(secret, ttlMinutes, 14), null, null, null));
    }

    @Test
    void roundTripsClaims() {
        JwtService s = service("0123456789abcdef0123456789abcdef", 30);
        UUID id = UUID.randomUUID();
        var claims = s.parse(s.createAccessToken(id, "a@b.jp", "USER")).orElseThrow();
        assertEquals(id.toString(), claims.getSubject());
        assertEquals("USER", claims.get("role", String.class));
    }

    @Test
    void rejectsTamperedAndForeignTokens() {
        JwtService a = service("0123456789abcdef0123456789abcdef", 30);
        JwtService b = service("ffffffffffffffffffffffffffffffff", 30);
        String token = a.createAccessToken(UUID.randomUUID(), "a@b.jp", "USER");
        assertTrue(b.parse(token).isEmpty());
        assertTrue(a.parse(token + "x").isEmpty());
        assertTrue(a.parse("not-a-jwt").isEmpty());
    }

    @Test
    void rejectsExpiredTokens() {
        JwtService s = service("0123456789abcdef0123456789abcdef", -1);
        assertTrue(s.parse(s.createAccessToken(UUID.randomUUID(), "a@b.jp", "USER")).isEmpty());
    }

    @Test
    void refusesShortSecret() {
        assertThrows(IllegalStateException.class, () -> service("short", 30));
    }
}
