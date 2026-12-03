
package com.lakshan.stockpilot.dto.purchaserequisition;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.Valid;
import java.util.List;

public class CreatePurchaseRequisitionRequest {

    @NotEmpty(message = "At least one requisition item is required")
    @Valid
    private List<PurchaseRequisitionItemRequest> items;

    private String notes;

    private Long warehouseId;

    public CreatePurchaseRequisitionRequest() {
    }

    public List<PurchaseRequisitionItemRequest> getItems() {
        return items;
    }

    public void setItems(List<PurchaseRequisitionItemRequest> items) {
        this.items = items;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public void setWarehouseId(Long warehouseId) {
        this.warehouseId = warehouseId;
    }
}
