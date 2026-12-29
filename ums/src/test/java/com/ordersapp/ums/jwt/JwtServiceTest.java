package com.ordersapp.ums.jwt;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.util.Base64;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private static final UUID USER_ID = UUID.fromString("0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e");
    private static final String SUBJECT = USER_ID.toString();
    private static final Duration ACCESS_EXPIRATION = Duration.ofMinutes(15);
    private static final Duration REFRESH_EXPIRATION = Duration.ofDays(7);

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        String secret = Base64.getEncoder().encodeToString(
                "ordersapp-test-jwt-secret-key-32!".getBytes()
        );
        jwtService = new JwtService(new JwtProperties(secret, ACCESS_EXPIRATION, REFRESH_EXPIRATION));
    }

    @Nested
    class GenerateAndValidate {

        @Test
        void accessToken_isValidForAccessTypeAndSubject() {
            String token = jwtService.generateAccessToken(USER_ID);

            assertThat(jwtService.extractSubject(token)).isEqualTo(SUBJECT);
            assertThat(jwtService.isTokenValid(token, SUBJECT, TokenType.ACCESS)).isTrue();
            assertThat(jwtService.isTokenValid(token, SUBJECT, TokenType.REFRESH)).isFalse();
            assertThat(jwtService.isTokenValid(token, UUID.randomUUID().toString(), TokenType.ACCESS)).isFalse();
        }

        @Test
        void refreshToken_isValidForRefreshTypeAndSubject() {
            String token = jwtService.generateRefreshToken(USER_ID);

            assertThat(jwtService.extractSubject(token)).isEqualTo(SUBJECT);
            assertThat(jwtService.isTokenValid(token, SUBJECT, TokenType.REFRESH)).isTrue();
            assertThat(jwtService.isTokenValid(token, SUBJECT, TokenType.ACCESS)).isFalse();
        }

        @Test
        void malformedToken_isInvalid() {
            assertThat(jwtService.isTokenValid("not-a-jwt", SUBJECT, TokenType.ACCESS)).isFalse();
        }

        @Test
        void expiredToken_isInvalid() throws Exception {
            JwtService shortLived = new JwtService(new JwtProperties(
                    Base64.getEncoder().encodeToString("ordersapp-test-jwt-secret-key-32!".getBytes()),
                    Duration.ofMillis(1),
                    REFRESH_EXPIRATION
            ));
            String token = shortLived.generateAccessToken(USER_ID);
            Thread.sleep(50);

            assertThat(shortLived.isTokenValid(token, SUBJECT, TokenType.ACCESS)).isFalse();
        }
    }

    @Nested
    class ExpirationAccessors {

        @Test
        void returnsConfiguredDurations() {
            assertThat(jwtService.getAccessTokenExpiration()).isEqualTo(ACCESS_EXPIRATION);
            assertThat(jwtService.getRefreshTokenExpiration()).isEqualTo(REFRESH_EXPIRATION);
        }
    }
}
