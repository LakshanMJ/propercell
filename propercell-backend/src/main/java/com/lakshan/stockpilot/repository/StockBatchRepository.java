
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.StockBatch;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface StockBatchRepository extends JpaRepository<StockBatch, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT b
        FROM StockBatch b
        WHERE b.product.id = :productId
          AND b.warehouse.id = :warehouseId
          AND b.remainingQuantity > 0
        ORDER BY b.receivedAt ASC, b.id ASC
        """)
    List<StockBatch> findAvailableBatchesForUpdate(
            @Param("productId") Long productId,
            @Param("warehouseId") Long warehouseId
    );

    @Query("""
    SELECT b
    FROM StockBatch b
    WHERE b.warehouse.id = :warehouseId
      AND b.remainingQuantity > 0
      AND b.product.active = true
    ORDER BY b.product.name ASC, b.receivedAt ASC, b.id ASC
    """)
    List<StockBatch> findAvailableBatchesByWarehouseId(
            @Param("warehouseId") Long warehouseId
    );

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
    SELECT b
    FROM StockBatch b
    WHERE b.product.id = :productId
      AND b.remainingQuantity > 0
    ORDER BY b.receivedAt ASC, b.id ASC
    """)
    List<StockBatch> findAllAvailableBatchesForProductUpdate(
            @Param("productId") Long productId
    );

    @Query("""
    SELECT b
    FROM StockBatch b
    WHERE b.product.id = :productId
      AND b.warehouse.id = :warehouseId
      AND b.remainingQuantity > 0
    ORDER BY b.receivedAt ASC, b.id ASC
    """)
    List<StockBatch> findAvailableBatchesByProductAndWarehouse(
            @Param("productId") Long productId,
            @Param("warehouseId") Long warehouseId
    );
}
