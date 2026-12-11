package com.athenaeum.library.controller;

import com.athenaeum.library.dto.LibraryDtos.BookRequest;
import com.athenaeum.library.model.Book;
import com.athenaeum.library.model.Role;
import com.athenaeum.library.security.RequireRoles;
import com.athenaeum.library.service.BookService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/books")
public class BookController {

    private final BookService bookService;

    public BookController(BookService bookService) {
        this.bookService = bookService;
    }

    @GetMapping
    public List<Book> listBooks(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "false") boolean availableOnly) {
        return bookService.search(q, category, availableOnly);
    }

    @GetMapping("/categories")
    public List<String> listCategories() {
        return bookService.getCategories();
    }

    @GetMapping("/{id}")
    public Book getBook(@PathVariable Long id) {
        return bookService.getById(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @RequireRoles({Role.ADMIN})
    public Book createBook(@Valid @RequestBody BookRequest request) {
        return bookService.create(request);
    }

    @PutMapping("/{id}")
    @RequireRoles({Role.ADMIN})
    public Book updateBook(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
        return bookService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @RequireRoles({Role.ADMIN})
    public void deleteBook(@PathVariable Long id) {
        bookService.delete(id);
    }
}
