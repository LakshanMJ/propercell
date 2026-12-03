
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.DeliveryNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DeliveryNoteRepository
        extends JpaRepository<DeliveryNote, Long> {

    Optional<DeliveryNote> findByDeliveryNoteNumber(String deliveryNoteNumber);

    boolean existsByDeliveryNoteNumber(String deliveryNoteNumber);

    List<DeliveryNote> findByPurchaseOrderIdOrderByCreatedAtDesc(Long purchaseOrderId);

    List<DeliveryNote> findByWarehouseIdOrderByCreatedAtDesc(Long warehouseId);

    boolean existsByPurchaseOrderIdAndWarehouseId(
            Long purchaseOrderId,
            Long warehouseId
    );

    List<DeliveryNote> findAllByOrderByCreatedAtDesc();
}
