
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.PurchaseOrder;
import com.lakshan.stockpilot.entity.PurchaseOrderStatus;

import jakarta.persistence.LockModeType;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface PurchaseOrderRepository
        extends JpaRepository<PurchaseOrder, Long> {

    Optional<PurchaseOrder> findByPoNumber(String poNumber);

    boolean existsByPoNumber(String poNumber);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT po
        FROM PurchaseOrder po
        WHERE po.id = :id
        """)
    Optional<PurchaseOrder> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT DISTINCT po
        FROM PurchaseOrder po
            JOIN PurchaseOrderItem item
            ON item.purchaseOrder = po
        WHERE (:status IS NULL OR po.status = :status)
          AND (
              :search = '' OR
              LOWER(po.poNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR
              LOWER(po.supplier.name) LIKE LOWER(CONCAT('%', :search, '%'))
          )
        """)
    Page<PurchaseOrder> searchPurchaseOrders(
            @Param("search") String search,
            @Param("status") PurchaseOrderStatus status,
            Pageable pageable
    );

    @Query("""
        SELECT DISTINCT po
        FROM PurchaseOrder po
        JOIN PurchaseOrderItem item
            ON item.purchaseOrder = po
        JOIN PurchaseOrderAllocation allocation
            ON allocation.purchaseOrderItem = item
        WHERE allocation.warehouse.id = :warehouseId
          AND (:status IS NULL OR po.status = :status)
          AND (
              :search = '' OR
              LOWER(po.poNumber) LIKE LOWER(CONCAT('%', :search, '%')) OR
              LOWER(po.supplier.name) LIKE LOWER(CONCAT('%', :search, '%'))
          )
        """)
    Page<PurchaseOrder> searchPurchaseOrdersByWarehouse(
            @Param("search") String search,
            @Param("status") PurchaseOrderStatus status,
            @Param("warehouseId") Long warehouseId,
            Pageable pageable
    );
}
