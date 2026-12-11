package com.athenaeum.library.repository;

import com.athenaeum.library.model.Role;
import com.athenaeum.library.model.UserAccount;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {
    Optional<UserAccount> findByUsernameIgnoreCase(String username);
    Optional<UserAccount> findByEmailIgnoreCase(String email);
    boolean existsByUsernameIgnoreCase(String username);
    boolean existsByEmailIgnoreCase(String email);
    List<UserAccount> findByRoleOrderByCreatedAtDesc(Role role);
    List<UserAccount> findAllByOrderByCreatedAtDesc();
}
