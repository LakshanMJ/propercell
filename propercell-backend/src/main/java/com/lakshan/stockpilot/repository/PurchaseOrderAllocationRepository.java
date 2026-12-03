
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.PurchaseOrderAllocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PurchaseOrderAllocationRepository
        extends JpaRepository<PurchaseOrderAllocation, Long> {

    List<PurchaseOrderAllocation> findByPurchaseOrderItemId(Long purchaseOrderItemId);

    List<PurchaseOrderAllocation>
    findByPurchaseOrderItemIdAndWarehouseId(
            Long purchaseOrderItemId,
            Long warehouseId
    );

    List<PurchaseOrderAllocation> findByPurchaseOrderItemPurchaseOrderId(Long purchaseOrderId);

    @Query("""
        SELECT COALESCE(SUM(a.allocatedQuantity), 0)
        FROM PurchaseOrderAllocation a
        WHERE a.purchaseRequisitionItem.id = :requisitionItemId
          AND a.purchaseOrderItem.purchaseOrder.status <>
              com.lakshan.stockpilot.entity.PurchaseOrderStatus.REJECTED
          AND a.purchaseOrderItem.purchaseOrder.status <>
              com.lakshan.stockpilot.entity.PurchaseOrderStatus.CANCELLED
        """)
    Long getTotalOrderedQuantityByRequisitionItemId(
            @Param("requisitionItemId") Long requisitionItemId
    );

    void deleteByPurchaseOrderItemPurchaseOrderId(Long purchaseOrderId);
}
