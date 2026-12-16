
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.RepairJob;
import com.lakshan.stockpilot.entity.RepairJobStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface RepairJobRepository extends JpaRepository<RepairJob, Long> {

    Optional<RepairJob> findByJobNumber(String jobNumber);

    boolean existsByJobNumber(String jobNumber);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM RepairJob r WHERE r.id = :id")
    Optional<RepairJob> findByIdForUpdate(@Param("id") Long id);

    List<RepairJob> findByWarehouseIdOrderByCreatedAtDesc(Long warehouseId);

    List<RepairJob> findByAssignedTechnicianIdAndWarehouseIdOrderByCreatedAtDesc(
            Long technicianId,
            Long warehouseId
    );

    List<RepairJob> findByWarehouseIdAndStatusOrderByCreatedAtDesc(
            Long warehouseId,
            RepairJobStatus status
    );

    List<RepairJob> findByAssignedTechnicianIdAndWarehouseIdAndStatusOrderByCreatedAtDesc(
            Long technicianId,
            Long warehouseId,
            RepairJobStatus status
    );
}
