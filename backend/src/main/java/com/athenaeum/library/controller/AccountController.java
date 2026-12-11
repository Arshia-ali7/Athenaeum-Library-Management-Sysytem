package com.athenaeum.library.controller;

import com.athenaeum.library.dto.AuthDtos.*;
import com.athenaeum.library.model.Role;
import com.athenaeum.library.model.UserAccount;
import com.athenaeum.library.security.JwtAuthInterceptor;
import com.athenaeum.library.security.RequireRoles;
import com.athenaeum.library.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/accounts")
public class AccountController {

    private final UserService userService;

    public AccountController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    @RequireRoles({Role.ADMIN, Role.STAFF})
    public List<UserSummary> listAccounts(
            @RequestParam(required = false) Role role,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        if (current.getRole() == Role.STAFF) {
            return userService.listAccounts(Role.USER);
        }
        return userService.listAccounts(role);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RequireRoles({Role.ADMIN})
    public UserSummary createAccount(@Valid @RequestBody CreateAccountRequest body) {
        return userService.createAccount(body);
    }

    @PutMapping("/{id}")
    @RequireRoles({Role.ADMIN})
    public UserSummary updateAccount(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAccountRequest body,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return userService.updateAccount(id, body, current.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @RequireRoles({Role.ADMIN})
    public void deleteAccount(@PathVariable Long id, HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        userService.deleteAccount(id, current.getId());
    }
}
