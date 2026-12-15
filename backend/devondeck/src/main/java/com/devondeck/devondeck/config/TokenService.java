package com.devondeck.devondeck.config;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/** Token signé léger pour l'environnement de test du sprint. */
@Service
public class TokenService {

    private static final String HMAC_ALGORITHM = "HmacSHA256";
    private static final long TOKEN_LIFETIME_SECONDS = 8 * 60 * 60;

    private final byte[] secret;

    public TokenService(@Value("${devondeck.security.token-secret}") String secret) {
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
    }

    public String createToken(String userId, String email, String role) {
        long expiresAt = Instant.now().plusSeconds(TOKEN_LIFETIME_SECONDS).getEpochSecond();
        String payload = String.join("|", userId, email, role, Long.toString(expiresAt));
        String encodedPayload = Base64.getUrlEncoder().withoutPadding()
                .encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return encodedPayload + "." + sign(encodedPayload);
    }

    public Optional<TokenClaims> parse(String token) {
        try {
            String[] parts = token.split("\\.", 2);
            if (parts.length != 2 || !MessageDigest.isEqual(
                    parts[1].getBytes(StandardCharsets.UTF_8),
                    sign(parts[0]).getBytes(StandardCharsets.UTF_8))) {
                return Optional.empty();
            }

            String payload = new String(
                    Base64.getUrlDecoder().decode(parts[0]),
                    StandardCharsets.UTF_8);
            String[] values = payload.split("\\|", 4);
            if (values.length != 4 || Instant.now().getEpochSecond() >= Long.parseLong(values[3])) {
                return Optional.empty();
            }
            return Optional.of(new TokenClaims(values[0], values[1], values[2]));
        } catch (IllegalArgumentException exception) {
            return Optional.empty();
        }
    }

    private String sign(String value) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALGORITHM);
            mac.init(new SecretKeySpec(secret, HMAC_ALGORITHM));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(value.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("Impossible de signer le token.", exception);
        }
    }

    public record TokenClaims(String userId, String email, String role) {
    }
}
