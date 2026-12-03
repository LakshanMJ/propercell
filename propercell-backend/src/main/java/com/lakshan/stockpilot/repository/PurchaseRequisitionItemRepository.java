
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.PurchaseRequisitionItem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PurchaseRequisitionItemRepository
        extends JpaRepository<PurchaseRequisitionItem, Long> {

    List<PurchaseRequisitionItem> findByPurchaseRequisitionId(Long purchaseRequisitionId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT item
        FROM PurchaseRequisitionItem item
        WHERE item.id = :id
        """)
    Optional<PurchaseRequisitionItem> findByIdForUpdate(
            @Param("id") Long id
    );

    @Query("""
    SELECT item
    FROM PurchaseRequisitionItem item
    JOIN FETCH item.purchaseRequisition pr
    JOIN FETCH item.product product
    JOIN FETCH pr.warehouse warehouse
    WHERE pr.status IN (
        com.lakshan.stockpilot.entity.PurchaseRequisitionStatus.APPROVED,
        com.lakshan.stockpilot.entity.PurchaseRequisitionStatus.PARTIALLY_ORDERED
    )
    ORDER BY pr.id, item.id
    """)
    List<PurchaseRequisitionItem> findEligibleItemsForPurchaseOrder();
}
