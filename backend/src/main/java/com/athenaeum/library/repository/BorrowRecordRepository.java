package com.athenaeum.library.repository;

import com.athenaeum.library.model.BorrowRecord;
import com.athenaeum.library.model.BorrowStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface BorrowRecordRepository extends JpaRepository<BorrowRecord, Long> {
    List<BorrowRecord> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<BorrowRecord> findAllByOrderByCreatedAtDesc();
    List<BorrowRecord> findByStatusOrderByCreatedAtDesc(BorrowStatus status);
    long countByBookIdAndStatusIn(Long bookId, List<BorrowStatus> statuses);
    boolean existsByUserIdAndBookIdAndStatusIn(Long userId, Long bookId, List<BorrowStatus> statuses);

    @Query("SELECT r FROM BorrowRecord r WHERE r.status = 'ISSUED' AND r.dueDate < :today ORDER BY r.dueDate ASC")
    List<BorrowRecord> findOverdueRecords(@Param("today") LocalDate today);
}
