package com.shopkart.security;

import com.shopkart.entity.Product;
import com.shopkart.entity.Role;
import com.shopkart.entity.User;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private static final String STRONG_SECRET = "TestSecretKeyMustBeAtLeast32BytesLongForHS256Security!";

    @Test
    void generatesAndValidatesJwtToken() {
        JwtService jwtService = new JwtService(STRONG_SECRET, 60_000L);
        User user = new User("Rahul", "rahul@shopkart.in", "9876543210", "hashed", Role.USER);
        user.setId(42L);

        String token = jwtService.generateToken(user);
        assertNotNull(token);
        assertEquals("rahul@shopkart.in", jwtService.extractEmail(token));
        assertTrue(jwtService.isTokenValid(token, "rahul@shopkart.in"));
        assertFalse(jwtService.isTokenValid(token, "other@shopkart.in"));
    }

    @Test
    void rejectsTamperedToken() {
        JwtService jwtService = new JwtService(STRONG_SECRET, 60_000L);
        User user = new User("Rahul", "rahul@shopkart.in", "9876543210", "hashed", Role.USER);
        user.setId(1L);

        String token = jwtService.generateToken(user);
        String tampered = token.substring(0, token.length() - 2) + (token.endsWith("AA") ? "BB" : "AA");
        assertFalse(jwtService.isTokenValid(tampered, "rahul@shopkart.in"));
    }

    @Test
    void rejectsExpiredToken() {
        JwtService jwtService = new JwtService(STRONG_SECRET, -1000L);
        User user = new User("Rahul", "rahul@shopkart.in", "9876543210", "hashed", Role.USER);
        user.setId(1L);

        String token = jwtService.generateToken(user);
        assertFalse(jwtService.isTokenValid(token, "rahul@shopkart.in"));
    }

    @Test
    void rejectsWeakSecret() {
        assertThrows(IllegalArgumentException.class, () -> new JwtService("too-short-secret", 60_000L));
    }

    @Test
    void calculatesDiscountPercentCorrectly() {
        Product p = new Product();
        p.setMrp(new BigDecimal("79900"));
        p.setPrice(new BigDecimal("65999"));
        assertEquals(17, p.getDiscountPercent());
    }
}
