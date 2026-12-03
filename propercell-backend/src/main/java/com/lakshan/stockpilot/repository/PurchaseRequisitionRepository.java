package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.PurchaseRequisition;
import com.lakshan.stockpilot.entity.PurchaseRequisitionStatus;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PurchaseRequisitionRepository
        extends JpaRepository<PurchaseRequisition, Long> {

    boolean existsByWarehouse_IdAndStatusIn(
            Long warehouseId,
            List<PurchaseRequisitionStatus> statuses
    );

    @Query("""
            SELECT pr FROM PurchaseRequisition pr
            WHERE
                (
                    :search IS NULL OR :search = ''
                    OR LOWER(pr.warehouse.name)
                        LIKE LOWER(CONCAT('%', :search, '%'))
                    OR LOWER(pr.requestedBy.firstName)
                        LIKE LOWER(CONCAT('%', :search, '%'))
                    OR LOWER(pr.requestedBy.lastName)
                        LIKE LOWER(CONCAT('%', :search, '%'))
                    OR LOWER(COALESCE(pr.notes, ''))
                        LIKE LOWER(CONCAT('%', :search, '%'))
                )
                AND (:warehouseId IS NULL
                    OR pr.warehouse.id = :warehouseId)
                AND (:status IS NULL OR pr.status = :status)
            """)
    Page<PurchaseRequisition> searchPurchaseRequisitions(
            @Param("search") String search,
            @Param("warehouseId") Long warehouseId,
            @Param("status") PurchaseRequisitionStatus status,
            Pageable pageable
    );
}