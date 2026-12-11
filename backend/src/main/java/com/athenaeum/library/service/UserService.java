package com.athenaeum.library.service;

import com.athenaeum.library.dto.AuthDtos.*;
import com.athenaeum.library.exception.ApiException;
import com.athenaeum.library.model.AccountStatus;
import com.athenaeum.library.model.Role;
import com.athenaeum.library.model.UserAccount;
import com.athenaeum.library.repository.UserAccountRepository;
import com.athenaeum.library.security.JwtService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserAccountRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UserService(UserAccountRepository userRepo, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse login(LoginRequest req) {
        String id = req.identifier().trim();
        UserAccount user = userRepo.findByUsernameIgnoreCase(id)
                .or(() -> userRepo.findByEmailIgnoreCase(id))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password."));

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid username/email or password.");
        }
        if (user.getStatus() == AccountStatus.SUSPENDED) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account has been suspended. Contact an administrator.");
        }
        if (user.getStatus() == AccountStatus.PENDING) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your registration is pending administrator approval.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user));
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String username = req.username().trim();
        String email = req.email().trim().toLowerCase();

        if (userRepo.existsByUsernameIgnoreCase(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "Username is already taken.");
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already registered.");
        }

        UserAccount user = new UserAccount();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(Role.USER);
        user.setStatus(AccountStatus.ACTIVE);
        user.setPhone(req.phone());
        user.setDepartment(req.department());
        user.setAddress(req.address());
        user = userRepo.save(user);

        user.setMemberCode(String.format("LIB-%04d", user.getId()));
        user = userRepo.save(user);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toSummary(user));
    }

    @Transactional
    public UserSummary updateProfile(UserAccount current, UpdateProfileRequest req) {
        String email = req.email().trim().toLowerCase();
        userRepo.findByEmailIgnoreCase(email).ifPresent(existing -> {
            if (!existing.getId().equals(current.getId())) {
                throw new ApiException(HttpStatus.CONFLICT, "Email is already used by another account.");
            }
        });
        current.setFullName(req.fullName().trim());
        current.setEmail(email);
        current.setPhone(req.phone());
        current.setDepartment(req.department());
        current.setAddress(req.address());
        return toSummary(userRepo.save(current));
    }

    public List<UserSummary> listAccounts(Role roleFilter) {
        List<UserAccount> list = roleFilter == null
                ? userRepo.findAllByOrderByCreatedAtDesc()
                : userRepo.findByRoleOrderByCreatedAtDesc(roleFilter);
        return list.stream().map(this::toSummary).toList();
    }

    @Transactional
    public UserSummary createAccount(CreateAccountRequest req) {
        String username = req.username().trim();
        String email = req.email().trim().toLowerCase();
        if (userRepo.existsByUsernameIgnoreCase(username)) {
            throw new ApiException(HttpStatus.CONFLICT, "Username is already taken.");
        }
        if (userRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Email is already registered.");
        }

        UserAccount user = new UserAccount();
        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setRole(req.role() != null ? req.role() : Role.USER);
        user.setStatus(req.status() != null ? req.status() : AccountStatus.ACTIVE);
        user.setPhone(req.phone());
        user.setDepartment(req.department());
        user.setAddress(req.address());
        user = userRepo.save(user);

        String prefix = switch (user.getRole()) {
            case ADMIN -> "ADM";
            case STAFF -> "STF";
            case USER -> "LIB";
        };
        user.setMemberCode(String.format("%s-%04d", prefix, user.getId()));
        return toSummary(userRepo.save(user));
    }

    @Transactional
    public UserSummary updateAccount(Long id, UpdateAccountRequest req, Long actingUserId) {
        UserAccount user = userRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));

        String email = req.email().trim().toLowerCase();
        userRepo.findByEmailIgnoreCase(email).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Email is already used by another account.");
            }
        });

        user.setFullName(req.fullName().trim());
        user.setEmail(email);
        if (req.role() != null) {
            if (id.equals(actingUserId) && req.role() != Role.ADMIN) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot downgrade your own administrator role.");
            }
            user.setRole(req.role());
        }
        if (req.status() != null) {
            if (id.equals(actingUserId) && req.status() != AccountStatus.ACTIVE) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot suspend or deactivate your own account.");
            }
            user.setStatus(req.status());
        }
        user.setPhone(req.phone());
        user.setDepartment(req.department());
        user.setAddress(req.address());
        if (req.newPassword() != null && !req.newPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        }
        return toSummary(userRepo.save(user));
    }

    @Transactional
    public void deleteAccount(Long id, Long actingUserId) {
        if (id.equals(actingUserId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot delete your own account.");
        }
        UserAccount user = userRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Account not found."));
        userRepo.delete(user);
    }

    public UserSummary toSummary(UserAccount u) {
        return new UserSummary(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getUsername(),
                u.getRole(),
                u.getStatus(),
                u.getMemberCode(),
                u.getPhone(),
                u.getDepartment(),
                u.getAddress()
        );
    }
}
