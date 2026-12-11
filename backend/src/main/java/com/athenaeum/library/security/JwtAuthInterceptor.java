package com.athenaeum.library.security;

import com.athenaeum.library.exception.ApiException;
import com.athenaeum.library.model.AccountStatus;
import com.athenaeum.library.model.Role;
import com.athenaeum.library.model.UserAccount;
import com.athenaeum.library.repository.UserAccountRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.Arrays;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
public class JwtAuthInterceptor implements HandlerInterceptor {

    public static final String AUTH_USER_ATTR = "authenticatedUser";

    private final JwtService jwtService;
    private final UserAccountRepository userRepo;

    public JwtAuthInterceptor(JwtService jwtService, UserAccountRepository userRepo) {
        this.jwtService = jwtService;
        this.userRepo = userRepo;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        if (!(handler instanceof HandlerMethod method)) {
            return true;
        }

        RequireRoles annotation = method.getMethodAnnotation(RequireRoles.class);
        if (annotation == null) {
            annotation = method.getBeanType().getAnnotation(RequireRoles.class);
        }

        String header = request.getHeader("Authorization");
        UserAccount currentUser = null;
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7).trim();
            JwtService.TokenClaims claims = jwtService.parseAndValidate(token);
            if (claims != null) {
                currentUser = userRepo.findById(claims.userId()).orElse(null);
            }
        }

        if (currentUser != null) {
            request.setAttribute(AUTH_USER_ATTR, currentUser);
        }

        if (annotation == null) {
            return true;
        }

        if (currentUser == null) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Authentication required. Please log in.");
        }
        if (currentUser.getStatus() != AccountStatus.ACTIVE) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Your account is " + currentUser.getStatus().name().toLowerCase() + ".");
        }

        Role[] allowedRoles = annotation.value();
        if (allowedRoles.length > 0 && Arrays.stream(allowedRoles).noneMatch(r -> r == currentUser.getRole())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You do not have permission to perform this action.");
        }

        return true;
    }
}
