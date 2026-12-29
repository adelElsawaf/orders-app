package com.ordersapp.ums.security;

import org.junit.jupiter.api.Test;
import org.springframework.security.core.GrantedAuthority;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class CustomUserDetailsTest {

    @Test
    void exposesUserDetailsContract() {
        UUID id = UUID.fromString("0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e");
        CustomUserDetails details = new CustomUserDetails(id, "adel@example.com", "secret");

        assertThat(details.getId()).isEqualTo(id);
        assertThat(details.getUsername()).isEqualTo("adel@example.com");
        assertThat(details.getPassword()).isEqualTo("secret");
        assertThat(details.getAuthorities())
                .extracting(GrantedAuthority::getAuthority)
                .containsExactly("ROLE_USER");
        assertThat(details.isAccountNonExpired()).isTrue();
        assertThat(details.isAccountNonLocked()).isTrue();
        assertThat(details.isCredentialsNonExpired()).isTrue();
        assertThat(details.isEnabled()).isTrue();
    }
}
