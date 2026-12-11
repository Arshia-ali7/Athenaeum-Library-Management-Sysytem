package com.athenaeum.library.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public class LibraryDtos {

    public record BookRequest(
            @NotBlank String isbn,
            @NotBlank String title,
            @NotBlank String author,
            @NotBlank String category,
            String publisher,
            Integer publicationYear,
            String shelfLocation,
            String description,
            String coverTone,
            @NotNull @Min(1) Integer totalCopies,
            @Min(0) Integer availableCopies
    ) {}

    public record BorrowActionRequest(
            @NotNull Long bookId,
            Long userId,
            Integer loanDays,
            String notes,
            Boolean asRequest
    ) {}

    public record ReturnActionRequest(
            String notes
    ) {}
}
