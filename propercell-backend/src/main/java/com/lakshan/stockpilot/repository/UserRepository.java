package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByEmailAndIdNot(String email, Long id);

    Page<User> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
            String firstName,
            String lastName,
            String email,
            Pageable pageable
    );

    long countByRole_NameAndActiveTrue(String roleName);

    long countByRole_Id(Long roleId);

    long countByWarehouse_Id(Long warehouseId);

    List<User> findByRole_NameAndWarehouse_IdAndActiveTrue(
            String roleName,
            Long warehouseId
    );

    Optional<User> findByIdAndRole_NameAndWarehouse_IdAndActiveTrue(
            Long id,
            String roleName,
            Long warehouseId
    );
}
