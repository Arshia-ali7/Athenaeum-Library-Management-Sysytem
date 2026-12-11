package com.athenaeum.library.controller;

import com.athenaeum.library.dto.AuthDtos.*;
import com.athenaeum.library.model.UserAccount;
import com.athenaeum.library.security.JwtAuthInterceptor;
import com.athenaeum.library.security.RequireRoles;
import com.athenaeum.library.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return userService.login(request);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return userService.register(request);
    }

    @GetMapping("/me")
    @RequireRoles
    public UserSummary me(HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return userService.toSummary(current);
    }

    @PutMapping("/profile")
    @RequireRoles
    public UserSummary updateProfile(
            @Valid @RequestBody UpdateProfileRequest body,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return userService.updateProfile(current, body);
    }
}
