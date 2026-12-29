package com.ordersapp.ums.security.filters;

import com.ordersapp.ums.jwt.JwtService;
import com.ordersapp.ums.jwt.TokenType;
import com.ordersapp.ums.security.CustomUserDetails;
import com.ordersapp.ums.user.UserDetailsServiceImpl;
import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class JwtAuthenticationFilterTest {

    private static final UUID USER_ID = UUID.fromString("0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e");
    private static final String SUBJECT = USER_ID.toString();
    private static final String EMAIL = "adel_elsawaf@example.com";
    private static final String TOKEN = "jwt-access-token";

    @Mock
    private JwtService jwtService;

    @Mock
    private UserDetailsServiceImpl userDetailsService;

    @Mock
    private FilterChain filterChain;

    @InjectMocks
    private JwtAuthenticationFilter filter;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Nested
    class DoFilterInternal {

        @Test
        void whenAlreadyAuthenticated_skipsJwtProcessing() throws Exception {
            CustomUserDetails principal = samplePrincipal();
            SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities())
            );
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            filter.doFilterInternal(request, response, filterChain);

            verify(filterChain).doFilter(request, response);
            verifyNoInteractions(jwtService, userDetailsService);
            assertThat(SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                    .isSameAs(principal);
        }

        @Test
        void whenNoAccessTokenCookie_continuesWithoutAuthentication() throws Exception {
            MockHttpServletRequest request = new MockHttpServletRequest();
            MockHttpServletResponse response = new MockHttpServletResponse();

            filter.doFilterInternal(request, response, filterChain);

            verify(filterChain).doFilter(request, response);
            verifyNoInteractions(jwtService, userDetailsService);
            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
        }

        @Test
        void whenValidAccessToken_setsSecurityContext() throws Exception {
            CustomUserDetails principal = samplePrincipal();
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenReturn(SUBJECT);
            when(userDetailsService.loadUserById(USER_ID)).thenReturn(principal);
            when(jwtService.isTokenValid(TOKEN, SUBJECT, TokenType.ACCESS)).thenReturn(true);

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                    .isSameAs(principal);
            verify(filterChain).doFilter(request, response);
        }

        @Test
        void whenTokenInvalid_doesNotAuthenticateButContinues() throws Exception {
            CustomUserDetails principal = samplePrincipal();
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenReturn(SUBJECT);
            when(userDetailsService.loadUserById(USER_ID)).thenReturn(principal);
            when(jwtService.isTokenValid(TOKEN, SUBJECT, TokenType.ACCESS)).thenReturn(false);

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
            verify(filterChain).doFilter(request, response);
        }

        @Test
        void whenJwtProcessingThrows_clearsContextAndContinues() throws Exception {
            MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/users/me");
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenThrow(new RuntimeException("bad token"));

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
            verify(filterChain).doFilter(request, response);
            verify(userDetailsService, never()).loadUserById(any());
        }

        @Test
        void whenOnlyAnonymousAuth_processesJwt() throws Exception {
            SecurityContextHolder.getContext().setAuthentication(
                    new AnonymousAuthenticationToken(
                            "key",
                            "anonymousUser",
                            AuthorityUtils.createAuthorityList("ROLE_ANONYMOUS")
                    )
            );
            CustomUserDetails principal = samplePrincipal();
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenReturn(SUBJECT);
            when(userDetailsService.loadUserById(USER_ID)).thenReturn(principal);
            when(jwtService.isTokenValid(eq(TOKEN), eq(SUBJECT), eq(TokenType.ACCESS))).thenReturn(true);

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                    .isSameAs(principal);
        }

        @Test
        void whenExistingAuthNotAuthenticated_processesJwt() throws Exception {
            SecurityContextHolder.getContext().setAuthentication(
                    new UsernamePasswordAuthenticationToken(EMAIL, "password")
            );
            CustomUserDetails principal = samplePrincipal();
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenReturn(SUBJECT);
            when(userDetailsService.loadUserById(USER_ID)).thenReturn(principal);
            when(jwtService.isTokenValid(TOKEN, SUBJECT, TokenType.ACCESS)).thenReturn(true);

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                    .isSameAs(principal);
        }

        @Test
        void whenSubjectMissingFromToken_continuesWithoutAuthentication() throws Exception {
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("accessToken", TOKEN));
            MockHttpServletResponse response = new MockHttpServletResponse();

            when(jwtService.extractSubject(TOKEN)).thenReturn(null);

            filter.doFilterInternal(request, response, filterChain);

            assertThat(SecurityContextHolder.getContext().getAuthentication()).isNull();
            verify(userDetailsService, never()).loadUserById(any());
            verify(filterChain).doFilter(request, response);
        }

        @Test
        void whenCookiesPresentWithoutAccessToken_continuesWithoutAuthentication() throws Exception {
            MockHttpServletRequest request = new MockHttpServletRequest();
            request.setCookies(new Cookie("refreshToken", "refresh"));
            MockHttpServletResponse response = new MockHttpServletResponse();

            filter.doFilterInternal(request, response, filterChain);

            verify(filterChain).doFilter(request, response);
            verifyNoInteractions(jwtService, userDetailsService);
        }
    }

    private static CustomUserDetails samplePrincipal() {
        return new CustomUserDetails(USER_ID, EMAIL, "secret");
    }
}
