
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.GoodsReceivedNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface GoodsReceivedNoteRepository
        extends JpaRepository<GoodsReceivedNote, Long> {

    Optional<GoodsReceivedNote> findByGrnNumber(String grnNumber);

    boolean existsByGrnNumber(String grnNumber);

    Optional<GoodsReceivedNote> findByDeliveryNoteId(Long deliveryNoteId);

    List<GoodsReceivedNote> findByDeliveryNotePurchaseOrderIdOrderByReceivedAtDesc(
            Long purchaseOrderId
    );

    List<GoodsReceivedNote> findByDeliveryNoteWarehouseIdOrderByReceivedAtDesc(
            Long warehouseId
    );

    List<GoodsReceivedNote> findAllByOrderByReceivedAtDesc();
}
