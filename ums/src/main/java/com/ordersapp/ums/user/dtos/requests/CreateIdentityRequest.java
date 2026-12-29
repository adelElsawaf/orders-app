package com.ordersapp.ums.user.dtos.requests;

import com.ordersapp.ums.user_identity.enums.AuthProvider;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateIdentityRequest {
    private AuthProvider provider;
    private String providerUserId;
    private String secret;
}
