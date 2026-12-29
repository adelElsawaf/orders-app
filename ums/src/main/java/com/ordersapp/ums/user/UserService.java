package com.ordersapp.ums.user;

import com.ordersapp.ums.user.dtos.requests.CreateUserRequest;
import com.ordersapp.ums.user.dtos.responses.UserDTO;
import com.ordersapp.ums.user.exceptions.UserAlreadyExistsException;
import com.ordersapp.ums.user.exceptions.UserNotFoundException;
import com.ordersapp.ums.user_identity.UserIdentityService;
import com.ordersapp.ums.user_identity.enums.AuthProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final UserIdentityService userIdentityService;

    public boolean existsByEmail(String email) {
        return userRepository.existsByEmailIgnoreCase(email);
    }

    @Transactional
    public UserDTO createUser(CreateUserRequest request) {
        if (existsByEmail(request.getEmail())) {
            throw new UserAlreadyExistsException();
        }

        UserEntity user = userMapper.toEntity(request);

        if (request.getIdentity() != null) {
            user.getIdentities().add(userIdentityService.buildIdentity(user, request.getIdentity()));
        }

        return userMapper.toDto(userRepository.save(user));
    }

    @Transactional(readOnly = true)
    public UserDTO getById(UUID id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
        return userMapper.toDto(user);
    }

    @Transactional(readOnly = true)
    public UserDTO getUserByEmail(String email) {
        UserEntity user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UserNotFoundException(email));
        return userMapper.toDto(user);
    }

    @Transactional(readOnly = true)
    public Optional<UserDTO> findByGoogleId(String googleId) {
        return userIdentityService
                .findByProviderAndProviderUserId(AuthProvider.GOOGLE, googleId)
                .map(identity -> userMapper.toDto(identity.getUser()));
    }
}
