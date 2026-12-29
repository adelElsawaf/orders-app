package com.ordersapp.ums.security.exceptions;

import com.ordersapp.ums.exception.AppException;
import org.springframework.http.HttpStatus;

public class UnauthenticatedException extends AppException {

    public UnauthenticatedException() {
        super(HttpStatus.UNAUTHORIZED, "Authentication is required to access this resource");
    }
}
