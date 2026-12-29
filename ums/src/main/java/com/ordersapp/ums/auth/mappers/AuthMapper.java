package com.ordersapp.ums.auth.mappers;

import com.ordersapp.ums.auth.dtos.google_integrations.GoogleUserDTO;
import com.ordersapp.ums.auth.dtos.requests.RegisterRequest;
import com.ordersapp.ums.auth.dtos.responses.AuthUserDTO;
import com.ordersapp.ums.user.dtos.requests.CreateIdentityRequest;
import com.ordersapp.ums.user.dtos.requests.CreateUserRequest;
import com.ordersapp.ums.user.dtos.responses.UserDTO;
import com.ordersapp.ums.user_identity.enums.AuthProvider;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

@Component
public class AuthMapper {

    public CreateUserRequest toCreateUserRequest(RegisterRequest request) {
        return CreateUserRequest.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .identity(CreateIdentityRequest.builder()
                        .provider(AuthProvider.EMAIL_AND_PASSWORD)
                        .providerUserId(request.getEmail())
                        .secret(request.getPassword())
                        .build())
                .build();
    }

    public CreateUserRequest toCreateUserRequest(GoogleUserDTO googleUser) {
        return CreateUserRequest.builder()
                .firstName(StringUtils.hasText(googleUser.firstName()) ? googleUser.firstName() : "Google")
                .lastName(StringUtils.hasText(googleUser.lastName()) ? googleUser.lastName() : "User")
                .email(googleUser.email())
                .identity(CreateIdentityRequest.builder()
                        .provider(AuthProvider.GOOGLE)
                        .providerUserId(googleUser.googleId())
                        .build())
                .build();
    }

    public AuthUserDTO toAuthUserDTO(UserDTO user) {
        return AuthUserDTO.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .build();
    }
}
