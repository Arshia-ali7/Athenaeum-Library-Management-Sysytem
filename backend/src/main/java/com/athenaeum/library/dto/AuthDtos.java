package com.athenaeum.library.dto;

import com.athenaeum.library.model.AccountStatus;
import com.athenaeum.library.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public class AuthDtos {

    public record LoginRequest(
            @NotBlank String identifier,
            @NotBlank String password
    ) {}

    public record RegisterRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String username,
            @NotBlank String password,
            String phone,
            String department,
            String address
    ) {}

    public record UpdateProfileRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            String phone,
            String department,
            String address
    ) {}

    public record CreateAccountRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            @NotBlank String username,
            @NotBlank String password,
            Role role,
            AccountStatus status,
            String phone,
            String department,
            String address
    ) {}

    public record UpdateAccountRequest(
            @NotBlank String fullName,
            @NotBlank @Email String email,
            Role role,
            AccountStatus status,
            String phone,
            String department,
            String address,
            String newPassword
    ) {}

    public record AuthResponse(
            String token,
            UserSummary user
    ) {}

    public record UserSummary(
            Long id,
            String fullName,
            String email,
            String username,
            Role role,
            AccountStatus status,
            String memberCode,
            String phone,
            String department,
            String address
    ) {}
}
