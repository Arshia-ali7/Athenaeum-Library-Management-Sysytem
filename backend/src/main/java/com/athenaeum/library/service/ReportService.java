package com.athenaeum.library.service;

import com.athenaeum.library.model.*;
import com.athenaeum.library.repository.BookRepository;
import com.athenaeum.library.repository.BorrowRecordRepository;
import com.athenaeum.library.repository.UserAccountRepository;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;

@Service
public class ReportService {

    private final BookRepository bookRepo;
    private final UserAccountRepository userRepo;
    private final BorrowRecordRepository borrowRepo;

    public ReportService(BookRepository bookRepo, UserAccountRepository userRepo, BorrowRecordRepository borrowRepo) {
        this.bookRepo = bookRepo;
        this.userRepo = userRepo;
        this.borrowRepo = borrowRepo;
    }

    public Map<String, Object> getSummaryReport() {
        List<Book> books = bookRepo.findAll();
        List<UserAccount> accounts = userRepo.findAll();
        List<BorrowRecord> records = borrowRepo.findAllByOrderByCreatedAtDesc();

        int totalTitles = books.size();
        int totalCopies = books.stream().mapToInt(Book::getTotalCopies).sum();
        int availableCopies = books.stream().mapToInt(Book::getAvailableCopies).sum();

        long activeUsers = accounts.stream().filter(u -> u.getRole() == Role.USER && u.getStatus() == AccountStatus.ACTIVE).count();
        long staffCount = accounts.stream().filter(u -> u.getRole() == Role.STAFF).count();

        List<BorrowRecord> issued = records.stream().filter(r -> r.getStatus() == BorrowStatus.ISSUED).toList();
        List<BorrowRecord> returned = records.stream().filter(r -> r.getStatus() == BorrowStatus.RETURNED).toList();
        List<BorrowRecord> requested = records.stream().filter(r -> r.getStatus() == BorrowStatus.REQUESTED).toList();
        List<BorrowRecord> overdue = borrowRepo.findOverdueRecords(LocalDate.now());

        double collectedFines = returned.stream()
                .mapToDouble(r -> r.getFineAmount() != null ? r.getFineAmount() : 0.0)
                .sum();

        Map<String, Map<String, Integer>> categoryBreakdown = new LinkedHashMap<>();
        for (Book b : books) {
            categoryBreakdown.computeIfAbsent(b.getCategory(), k -> new LinkedHashMap<>(Map.of(
                    "titles", 0, "totalCopies", 0, "availableCopies", 0
            )));
            Map<String, Integer> entry = categoryBreakdown.get(b.getCategory());
            entry.put("titles", entry.get("titles") + 1);
            entry.put("totalCopies", entry.get("totalCopies") + b.getTotalCopies());
            entry.put("availableCopies", entry.get("availableCopies") + b.getAvailableCopies());
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("totalTitles", totalTitles);
        result.put("totalCopies", totalCopies);
        result.put("availableCopies", availableCopies);
        result.put("issuedCount", issued.size());
        result.put("returnedCount", returned.size());
        result.put("overdueCount", overdue.size());
        result.put("pendingRequestsCount", requested.size());
        result.put("activeMembersCount", activeUsers);
        result.put("staffCount", staffCount);
        result.put("collectedFines", Math.round(collectedFines * 100.0) / 100.0);
        result.put("categoryBreakdown", categoryBreakdown.entrySet().stream()
                .map(e -> Map.of(
                        "category", e.getKey(),
                        "titles", e.getValue().get("titles"),
                        "totalCopies", e.getValue().get("totalCopies"),
                        "availableCopies", e.getValue().get("availableCopies")
                )).collect(Collectors.toList()));
        result.put("issuedRecords", issued);
        result.put("returnedRecords", returned);
        result.put("overdueRecords", overdue);
        return result;
    }
}
