package com.athenaeum.library.service;

import com.athenaeum.library.dto.LibraryDtos.BorrowActionRequest;
import com.athenaeum.library.exception.ApiException;
import com.athenaeum.library.model.*;
import com.athenaeum.library.repository.BookRepository;
import com.athenaeum.library.repository.BorrowRecordRepository;
import com.athenaeum.library.repository.UserAccountRepository;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BorrowService {

    private final BorrowRecordRepository borrowRepo;
    private final BookRepository bookRepo;
    private final UserAccountRepository userRepo;
    private final int defaultLoanDays;
    private final double dailyOverdueFine;

    public BorrowService(
            BorrowRecordRepository borrowRepo,
            BookRepository bookRepo,
            UserAccountRepository userRepo,
            @Value("${app.library.default-loan-days:14}") int defaultLoanDays,
            @Value("${app.library.daily-overdue-fine:1.50}") double dailyOverdueFine) {
        this.borrowRepo = borrowRepo;
        this.bookRepo = bookRepo;
        this.userRepo = userRepo;
        this.defaultLoanDays = defaultLoanDays;
        this.dailyOverdueFine = dailyOverdueFine;
    }

    public List<BorrowRecord> getAllRecords(String filter) {
        if (filter == null || filter.isBlank() || "ALL".equalsIgnoreCase(filter)) {
            return borrowRepo.findAllByOrderByCreatedAtDesc();
        }
        if ("OVERDUE".equalsIgnoreCase(filter)) {
            return borrowRepo.findOverdueRecords(LocalDate.now());
        }
        BorrowStatus status = BorrowStatus.valueOf(filter.toUpperCase());
        return borrowRepo.findByStatusOrderByCreatedAtDesc(status);
    }

    public List<BorrowRecord> getUserRecords(Long userId) {
        return borrowRepo.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public BorrowRecord borrowOrIssue(BorrowActionRequest req, UserAccount actor) {
        boolean isStaffOrAdmin = actor.getRole() == Role.STAFF || actor.getRole() == Role.ADMIN;
        Long targetUserId = (isStaffOrAdmin && req.userId() != null) ? req.userId() : actor.getId();

        UserAccount borrower = userRepo.findById(targetUserId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrower account not found."));
        if (borrower.getStatus() != AccountStatus.ACTIVE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Borrower account is not active.");
        }

        Book book = bookRepo.findById(req.bookId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found."));

        boolean alreadyHolding = borrowRepo.existsByUserIdAndBookIdAndStatusIn(
                borrower.getId(), book.getId(), List.of(BorrowStatus.REQUESTED, BorrowStatus.ISSUED)
        );
        if (alreadyHolding) {
            throw new ApiException(HttpStatus.CONFLICT, "This user already has an active loan or pending request for this book.");
        }

        boolean asRequest = Boolean.TRUE.equals(req.asRequest()) && !isStaffOrAdmin;
        int loanDays = (req.loanDays() != null && req.loanDays() > 0 && req.loanDays() <= 60)
                ? req.loanDays() : defaultLoanDays;

        BorrowRecord record = new BorrowRecord();
        record.setBook(book);
        record.setUser(borrower);
        record.setBorrowDate(LocalDate.now());
        record.setDueDate(LocalDate.now().plusDays(loanDays));
        record.setNotes(req.notes());

        if (asRequest) {
            if (book.getAvailableCopies() <= 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "No copies are currently available to request.");
            }
            record.setStatus(BorrowStatus.REQUESTED);
        } else {
            if (book.getAvailableCopies() <= 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "No copies available for borrowing.");
            }
            book.setAvailableCopies(book.getAvailableCopies() - 1);
            bookRepo.save(book);
            record.setStatus(BorrowStatus.ISSUED);
            if (isStaffOrAdmin) {
                record.setProcessedBy(actor);
            }
        }

        return borrowRepo.save(record);
    }

    @Transactional
    public BorrowRecord approveRequest(Long recordId, UserAccount staff, Integer loanDays) {
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found."));
        if (record.getStatus() != BorrowStatus.REQUESTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only requested records can be issued.");
        }
        Book book = record.getBook();
        if (book.getAvailableCopies() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "No copies of this book are currently available.");
        }
        book.setAvailableCopies(book.getAvailableCopies() - 1);
        bookRepo.save(book);

        int days = (loanDays != null && loanDays > 0 && loanDays <= 60) ? loanDays : defaultLoanDays;
        record.setStatus(BorrowStatus.ISSUED);
        record.setBorrowDate(LocalDate.now());
        record.setDueDate(LocalDate.now().plusDays(days));
        record.setProcessedBy(staff);
        return borrowRepo.save(record);
    }

    @Transactional
    public BorrowRecord rejectRequest(Long recordId, UserAccount staff, String notes) {
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found."));
        if (record.getStatus() != BorrowStatus.REQUESTED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only pending requests can be rejected.");
        }
        record.setStatus(BorrowStatus.REJECTED);
        record.setProcessedBy(staff);
        if (notes != null && !notes.isBlank()) {
            record.setNotes(notes);
        }
        return borrowRepo.save(record);
    }

    @Transactional
    public BorrowRecord returnBook(Long recordId, UserAccount actor, String notes) {
        BorrowRecord record = borrowRepo.findById(recordId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Borrow record not found."));
        if (record.getStatus() != BorrowStatus.ISSUED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only issued books can be returned.");
        }
        boolean isStaffOrAdmin = actor.getRole() == Role.STAFF || actor.getRole() == Role.ADMIN;
        if (!isStaffOrAdmin && !record.getUser().getId().equals(actor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only return your own borrowed books.");
        }

        LocalDate today = LocalDate.now();
        record.setStatus(BorrowStatus.RETURNED);
        record.setReturnDate(today);
        if (isStaffOrAdmin) {
            record.setProcessedBy(actor);
        }
        if (notes != null && !notes.isBlank()) {
            record.setNotes(notes);
        }

        if (record.getDueDate() != null && today.isAfter(record.getDueDate())) {
            long overdueDays = ChronoUnit.DAYS.between(record.getDueDate(), today);
            record.setFineAmount(Math.round(overdueDays * dailyOverdueFine * 100.0) / 100.0);
        } else {
            record.setFineAmount(0.0);
        }

        Book book = record.getBook();
        book.setAvailableCopies(Math.min(book.getTotalCopies(), book.getAvailableCopies() + 1));
        bookRepo.save(book);

        return borrowRepo.save(record);
    }
}
