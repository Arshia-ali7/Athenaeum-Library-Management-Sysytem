package com.athenaeum.library.controller;

import com.athenaeum.library.dto.LibraryDtos.*;
import com.athenaeum.library.model.BorrowRecord;
import com.athenaeum.library.model.Role;
import com.athenaeum.library.model.UserAccount;
import com.athenaeum.library.security.JwtAuthInterceptor;
import com.athenaeum.library.security.RequireRoles;
import com.athenaeum.library.service.BorrowService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/borrows")
public class BorrowController {

    private final BorrowService borrowService;

    public BorrowController(BorrowService borrowService) {
        this.borrowService = borrowService;
    }

    @GetMapping
    @RequireRoles({Role.ADMIN, Role.STAFF})
    public List<BorrowRecord> listAll(@RequestParam(required = false) String filter) {
        return borrowService.getAllRecords(filter);
    }

    @GetMapping("/my")
    @RequireRoles
    public List<BorrowRecord> listMine(HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return borrowService.getUserRecords(current.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RequireRoles
    public BorrowRecord borrowOrIssue(
            @Valid @RequestBody BorrowActionRequest body,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return borrowService.borrowOrIssue(body, current);
    }

    @PostMapping("/{id}/approve")
    @RequireRoles({Role.ADMIN, Role.STAFF})
    public BorrowRecord approveRequest(
            @PathVariable Long id,
            @RequestParam(required = false) Integer loanDays,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return borrowService.approveRequest(id, current, loanDays);
    }

    @PostMapping("/{id}/reject")
    @RequireRoles({Role.ADMIN, Role.STAFF})
    public BorrowRecord rejectRequest(
            @PathVariable Long id,
            @RequestBody(required = false) ReturnActionRequest body,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return borrowService.rejectRequest(id, current, body != null ? body.notes() : null);
    }

    @PostMapping("/{id}/return")
    @RequireRoles
    public BorrowRecord returnBook(
            @PathVariable Long id,
            @RequestBody(required = false) ReturnActionRequest body,
            HttpServletRequest request) {
        UserAccount current = (UserAccount) request.getAttribute(JwtAuthInterceptor.AUTH_USER_ATTR);
        return borrowService.returnBook(id, current, body != null ? body.notes() : null);
    }
}
