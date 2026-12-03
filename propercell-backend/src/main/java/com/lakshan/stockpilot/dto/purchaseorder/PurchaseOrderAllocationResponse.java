
package com.lakshan.stockpilot.dto.purchaseorder;

public class PurchaseOrderAllocationResponse {

    private Long id;
    private Long purchaseRequisitionId;
    private Long purchaseRequisitionItemId;
    private Long warehouseId;
    private String warehouseName;
    private Integer allocatedQuantity;

    public PurchaseOrderAllocationResponse(
            Long id,
            Long purchaseRequisitionId,
            Long purchaseRequisitionItemId,
            Long warehouseId,
            String warehouseName,
            Integer allocatedQuantity
    ) {
        this.id = id;
        this.purchaseRequisitionId = purchaseRequisitionId;
        this.purchaseRequisitionItemId = purchaseRequisitionItemId;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.allocatedQuantity = allocatedQuantity;
    }

    public Long getId() {
        return id;
    }

    public Long getPurchaseRequisitionId() {
        return purchaseRequisitionId;
    }

    public Long getPurchaseRequisitionItemId() {
        return purchaseRequisitionItemId;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public Integer getAllocatedQuantity() {
        return allocatedQuantity;
    }
}
