package com.ordersapp.ums.auth.dtos.responses;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(name = "AuthUser", description = "Authenticated user profile returned after registration.")
public class AuthUserDTO {
    @Schema(description = "Unique user identifier (UUID v7)", example = "0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e")
    private UUID id;

    @Schema(description = "User's first name", example = "Ada")
    private String firstName;

    @Schema(description = "User's last name", example = "Lovelace")
    private String lastName;

    @Schema(description = "User's email address", example = "ada@example.com")
    private String email;
}
