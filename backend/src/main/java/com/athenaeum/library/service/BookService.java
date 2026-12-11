package com.athenaeum.library.service;

import com.athenaeum.library.dto.LibraryDtos.BookRequest;
import com.athenaeum.library.exception.ApiException;
import com.athenaeum.library.model.Book;
import com.athenaeum.library.model.BorrowStatus;
import com.athenaeum.library.repository.BookRepository;
import com.athenaeum.library.repository.BorrowRecordRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookService {

    private final BookRepository bookRepo;
    private final BorrowRecordRepository borrowRepo;

    public BookService(BookRepository bookRepo, BorrowRecordRepository borrowRepo) {
        this.bookRepo = bookRepo;
        this.borrowRepo = borrowRepo;
    }

    public List<Book> search(String q, String category, boolean availableOnly) {
        return bookRepo.searchBooks(
                q == null ? "" : q.trim(),
                category == null ? "" : category.trim(),
                availableOnly
        );
    }

    public List<String> getCategories() {
        return bookRepo.findAllCategories();
    }

    public Book getById(Long id) {
        return bookRepo.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Book not found."));
    }

    @Transactional
    public Book create(BookRequest req) {
        String isbn = req.isbn().trim();
        if (bookRepo.existsByIsbnIgnoreCase(isbn)) {
            throw new ApiException(HttpStatus.CONFLICT, "A book with ISBN " + isbn + " already exists.");
        }
        Book book = new Book();
        applyFields(book, req);
        int available = req.availableCopies() != null
                ? Math.min(req.availableCopies(), req.totalCopies())
                : req.totalCopies();
        book.setAvailableCopies(available);
        return bookRepo.save(book);
    }

    @Transactional
    public Book update(Long id, BookRequest req) {
        Book book = getById(id);
        String isbn = req.isbn().trim();
        bookRepo.findByIsbnIgnoreCase(isbn).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Another book already uses ISBN " + isbn + ".");
            }
        });

        long activeIssued = borrowRepo.countByBookIdAndStatusIn(id, List.of(BorrowStatus.ISSUED));
        if (req.totalCopies() < activeIssued) {
            throw new ApiException(
                    HttpStatus.BAD_REQUEST,
                    "Total copies cannot be less than currently issued copies (" + activeIssued + ")."
            );
        }

        applyFields(book, req);
        int maxAvailable = (int) (req.totalCopies() - activeIssued);
        int requestedAvailable = req.availableCopies() != null ? req.availableCopies() : maxAvailable;
        book.setAvailableCopies(Math.max(0, Math.min(requestedAvailable, maxAvailable)));
        return bookRepo.save(book);
    }

    @Transactional
    public void delete(Long id) {
        Book book = getById(id);
        long activeIssued = borrowRepo.countByBookIdAndStatusIn(id, List.of(BorrowStatus.ISSUED));
        if (activeIssued > 0) {
            throw new ApiException(
                    HttpStatus.CONFLICT,
                    "Cannot remove book while " + activeIssued + " copy(ies) are currently issued."
            );
        }
        bookRepo.delete(book);
    }

    private void applyFields(Book book, BookRequest req) {
        book.setIsbn(req.isbn().trim());
        book.setTitle(req.title().trim());
        book.setAuthor(req.author().trim());
        book.setCategory(req.category().trim());
        book.setPublisher(req.publisher());
        book.setPublicationYear(req.publicationYear());
        book.setShelfLocation(req.shelfLocation());
        book.setDescription(req.description());
        book.setCoverTone(req.coverTone() != null && !req.coverTone().isBlank() ? req.coverTone() : "emerald");
        book.setTotalCopies(req.totalCopies());
    }
}
