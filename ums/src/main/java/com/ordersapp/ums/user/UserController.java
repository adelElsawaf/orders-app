package com.ordersapp.ums.user;

import com.ordersapp.ums.security.SecurityUtils;
import com.ordersapp.ums.user.documentation.apis.GetLoggedInUserDocumentation;
import com.ordersapp.ums.user.documentation.controllers.UserControllerDocumentation;
import com.ordersapp.ums.user.dtos.responses.UserDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@UserControllerDocumentation
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetLoggedInUserDocumentation
    @GetMapping("/me")
    public UserDTO getLoggedInUser() {
        return userService.getById(SecurityUtils.requireCurrentUser().getId());
    }
}
