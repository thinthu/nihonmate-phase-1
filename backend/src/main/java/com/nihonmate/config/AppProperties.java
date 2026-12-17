package com.nihonmate.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "nihonmate")
public record AppProperties(Jwt jwt, Cors cors, RateLimit rateLimit, String aiServiceUrl) {
    public record Jwt(String secret, long accessTtlMinutes, long refreshTtlDays) {}
    public record Cors(String allowedOrigins) {}
    public record RateLimit(int authPerMinute) {}
}
