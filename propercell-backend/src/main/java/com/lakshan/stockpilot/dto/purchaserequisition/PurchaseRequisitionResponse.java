package com.lakshan.stockpilot.dto.purchaserequisition;

import java.time.LocalDateTime;
import java.util.List;

public class PurchaseRequisitionResponse {

    private Long id;
    private Long warehouseId;
    private String warehouseName;

    private Long requestedById;
    private String requestedByName;

    private String status;
    private String notes;
    private LocalDateTime createdAt;

    private Long reviewedById;
    private String reviewedByName;
    private LocalDateTime reviewedAt;
    private String rejectionReason;

    private List<PurchaseRequisitionItemResponse> items;

    public PurchaseRequisitionResponse(
            Long id,
            Long warehouseId,
            String warehouseName,
            Long requestedById,
            String requestedByName,
            String status,
            String notes,
            LocalDateTime createdAt,
            Long reviewedById,
            String reviewedByName,
            LocalDateTime reviewedAt,
            String rejectionReason,
            List<PurchaseRequisitionItemResponse> items
    ) {
        this.id = id;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.requestedById = requestedById;
        this.requestedByName = requestedByName;
        this.status = status;
        this.notes = notes;
        this.createdAt = createdAt;
        this.reviewedById = reviewedById;
        this.reviewedByName = reviewedByName;
        this.reviewedAt = reviewedAt;
        this.rejectionReason = rejectionReason;
        this.items = items;
    }

    public Long getId() {
        return id;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public Long getRequestedById() {
        return requestedById;
    }

    public String getRequestedByName() {
        return requestedByName;
    }

    public String getStatus() {
        return status;
    }

    public String getNotes() {
        return notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Long getReviewedById() {
        return reviewedById;
    }

    public String getReviewedByName() {
        return reviewedByName;
    }

    public LocalDateTime getReviewedAt() {
        return reviewedAt;
    }

    public String getRejectionReason() {
        return rejectionReason;
    }

    public List<PurchaseRequisitionItemResponse> getItems() {
        return items;
    }
}