
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.GoodsReceivedNoteItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface GoodsReceivedNoteItemRepository
        extends JpaRepository<GoodsReceivedNoteItem, Long> {

    List<GoodsReceivedNoteItem> findByGoodsReceivedNoteId(Long grnId);

    @Query("""
        SELECT COALESCE(SUM(item.acceptedQuantity), 0)
        FROM GoodsReceivedNoteItem item
        WHERE item.deliveryNoteItem.purchaseOrderAllocation.id = :allocationId
        """)
    Long getTotalAcceptedQuantityByAllocationId(
            @Param("allocationId") Long allocationId
    );

    @Query("""
    SELECT COALESCE(SUM(item.receivedQuantity - item.acceptedQuantity), 0)
    FROM GoodsReceivedNoteItem item
    WHERE item.deliveryNoteItem.purchaseOrderAllocation.id = :allocationId
    """)
    Long getTotalRejectedQuantityByAllocationId(@Param("allocationId") Long allocationId);

    @Query("""
        SELECT COALESCE(SUM(item.acceptedQuantity), 0)
        FROM GoodsReceivedNoteItem item
        WHERE item.deliveryNoteItem.purchaseOrderAllocation.purchaseOrderItem.purchaseOrder.id = :purchaseOrderId
        """)
    Long getTotalAcceptedQuantityByPurchaseOrderId(
            @Param("purchaseOrderId") Long purchaseOrderId
    );
}
