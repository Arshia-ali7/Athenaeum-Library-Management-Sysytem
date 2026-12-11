package com.athenaeum.library.repository;

import com.athenaeum.library.model.Book;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findByIsbnIgnoreCase(String isbn);
    boolean existsByIsbnIgnoreCase(String isbn);

    @Query("""
            SELECT b FROM Book b
            WHERE (:q IS NULL OR :q = ''
                   OR LOWER(b.title) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(b.author) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(b.category) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(b.isbn) LIKE LOWER(CONCAT('%', :q, '%')))
              AND (:category IS NULL OR :category = '' OR LOWER(b.category) = LOWER(:category))
              AND (:availableOnly = false OR b.availableCopies > 0)
            ORDER BY b.title ASC
            """)
    List<Book> searchBooks(@Param("q") String q,
                           @Param("category") String category,
                           @Param("availableOnly") boolean availableOnly);

    @Query("SELECT DISTINCT b.category FROM Book b ORDER BY b.category ASC")
    List<String> findAllCategories();
}
