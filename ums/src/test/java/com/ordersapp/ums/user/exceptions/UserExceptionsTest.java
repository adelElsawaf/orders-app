package com.ordersapp.ums.user.exceptions;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class UserExceptionsTest {

    @Test
    void userAlreadyExists_defaultMessage() {
        UserAlreadyExistsException exception = new UserAlreadyExistsException();

        assertThat(exception.getStatus()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(exception.getMessage()).isEqualTo("A user with this email already exists");
    }

    @Test
    void userAlreadyExists_customMessage() {
        UserAlreadyExistsException exception = new UserAlreadyExistsException("custom");

        assertThat(exception.getStatus()).isEqualTo(HttpStatus.CONFLICT);
        assertThat(exception.getMessage()).isEqualTo("custom");
    }

    @Test
    void userNotFound_byEmailAndId() {
        assertThat(new UserNotFoundException("a@b.com").getMessage())
                .isEqualTo("User not found with email: a@b.com");
        UUID id = UUID.fromString("0193f4c2-8a1e-7b3c-9d2f-4e5a6b7c8d9e");
        assertThat(new UserNotFoundException(id).getMessage())
                .isEqualTo("User not found with id: " + id);
        assertThat(new UserNotFoundException(id).getStatus()).isEqualTo(HttpStatus.NOT_FOUND);
    }
}
