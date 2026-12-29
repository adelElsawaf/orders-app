package com.ordersapp.ums.user;

import com.ordersapp.ums.security.CustomUserDetails;
import com.ordersapp.ums.user.exceptions.UserNotFoundException;
import com.ordersapp.ums.user_identity.UserIdentityEntity;
import com.ordersapp.ums.user_identity.UserIdentityService;
import com.ordersapp.ums.user_identity.enums.AuthProvider;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserDetailsServiceImplTest {

    private static final UUID USER_ID = UUID.fromString("0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e");
    private static final String EMAIL = "adel_elsawaf@example.com";
    private static final String HASHED_SECRET = "hashed-secret";

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserIdentityService userIdentityService;

    @InjectMocks
    private UserDetailsServiceImpl userDetailsService;

    @Nested
    class LoadUserByUsername {

        @Test
        void whenEmailPasswordIdentityPresent_returnsCustomUserDetailsWithSecret() {
            UserEntity user = sampleUser();
            UserIdentityEntity identity = UserIdentityEntity.builder()
                    .credentialSecret(HASHED_SECRET)
                    .build();

            when(userRepository.findByEmailIgnoreCase(EMAIL)).thenReturn(Optional.of(user));
            when(userIdentityService.findByProviderAndProviderUserId(AuthProvider.EMAIL_AND_PASSWORD, EMAIL))
                    .thenReturn(Optional.of(identity));

            UserDetails actual = userDetailsService.loadUserByUsername(EMAIL);

            assertThat(actual).isInstanceOf(CustomUserDetails.class);
            CustomUserDetails details = (CustomUserDetails) actual;
            assertThat(details.getId()).isEqualTo(USER_ID);
            assertThat(details.getUsername()).isEqualTo(EMAIL);
            assertThat(details.getPassword()).isEqualTo(HASHED_SECRET);
            verify(userRepository).findByEmailIgnoreCase(EMAIL);
        }

        @Test
        void whenEmailPasswordIdentityMissing_returnsCustomUserDetailsWithNullPassword() {
            when(userRepository.findByEmailIgnoreCase(EMAIL)).thenReturn(Optional.of(sampleUser()));
            when(userIdentityService.findByProviderAndProviderUserId(AuthProvider.EMAIL_AND_PASSWORD, EMAIL))
                    .thenReturn(Optional.empty());

            UserDetails actual = userDetailsService.loadUserByUsername(EMAIL);

            assertThat(actual.getPassword()).isNull();
            assertThat(actual.getUsername()).isEqualTo(EMAIL);
        }

        @Test
        void whenUserMissing_throwsUserNotFoundException() {
            when(userRepository.findByEmailIgnoreCase(EMAIL)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> userDetailsService.loadUserByUsername(EMAIL))
                    .isInstanceOf(UserNotFoundException.class)
                    .hasMessageContaining(EMAIL);
        }
    }

    @Nested
    class LoadUserById {

        @Test
        void whenUserPresent_returnsCustomUserDetailsWithoutPassword() {
            when(userRepository.findById(USER_ID)).thenReturn(Optional.of(sampleUser()));

            CustomUserDetails actual = userDetailsService.loadUserById(USER_ID);

            assertThat(actual.getId()).isEqualTo(USER_ID);
            assertThat(actual.getUsername()).isEqualTo(EMAIL);
            assertThat(actual.getPassword()).isNull();
        }

        @Test
        void whenUserMissing_throwsUserNotFoundException() {
            when(userRepository.findById(USER_ID)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> userDetailsService.loadUserById(USER_ID))
                    .isInstanceOf(UserNotFoundException.class)
                    .hasMessageContaining(USER_ID.toString());
        }
    }

    private static UserEntity sampleUser() {
        return UserEntity.builder()
                .id(USER_ID)
                .firstName("Adel")
                .lastName("Elsawaf")
                .email(EMAIL)
                .build();
    }
}
