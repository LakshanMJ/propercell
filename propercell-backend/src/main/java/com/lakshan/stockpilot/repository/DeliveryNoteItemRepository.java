
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.DeliveryNoteItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DeliveryNoteItemRepository
        extends JpaRepository<DeliveryNoteItem, Long> {

    List<DeliveryNoteItem> findByDeliveryNoteId(Long deliveryNoteId);

    List<DeliveryNoteItem> findByPurchaseOrderAllocationId(
            Long allocationId
    );

    @Query("""
        SELECT COALESCE(SUM(item.shippedQuantity), 0)
        FROM DeliveryNoteItem item
        WHERE item.purchaseOrderAllocation.id = :allocationId
        """)
    Long getTotalShippedQuantityByAllocationId(
            @Param("allocationId") Long allocationId
    );
}
