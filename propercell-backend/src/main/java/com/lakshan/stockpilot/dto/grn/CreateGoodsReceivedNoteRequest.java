
package com.lakshan.stockpilot.dto.grn;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public class CreateGoodsReceivedNoteRequest {

    @NotNull(message = "Delivery note is required")
    private Long deliveryNoteId;

    private String notes;

    @NotEmpty(message = "At least one received item is required")
    @Valid
    private List<CreateGoodsReceivedNoteItemRequest> items;

    public Long getDeliveryNoteId() {
        return deliveryNoteId;
    }

    public void setDeliveryNoteId(Long deliveryNoteId) {
        this.deliveryNoteId = deliveryNoteId;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<CreateGoodsReceivedNoteItemRequest> getItems() {
        return items;
    }

    public void setItems(List<CreateGoodsReceivedNoteItemRequest> items) {
        this.items = items;
    }
}
