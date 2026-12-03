
package com.lakshan.stockpilot.dto.purchaseorder;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class PurchaseOrderResponse {

    private Long id;
    private String poNumber;

    private Long supplierId;
    private String supplierName;

    private Long createdById;
    private String createdByName;

    private Long approvedById;
    private String approvedByName;
    private LocalDateTime approvedAt;

    private Long rejectedById;
    private String rejectedByName;
    private LocalDateTime rejectedAt;

    private Long issuedById;
    private String issuedByName;
    private LocalDateTime issuedAt;

    private String status;
    private LocalDateTime createdAt;
    private String rejectionReason;

    private BigDecimal totalAmount;
    private List<PurchaseOrderItemResponse> items;

    public PurchaseOrderResponse(
            Long id,
            String poNumber,
            Long supplierId,
            String supplierName,
            Long createdById,
            String createdByName,
            Long approvedById,
            String approvedByName,
            LocalDateTime approvedAt,
            Long rejectedById,
            String rejectedByName,
            LocalDateTime rejectedAt,
            Long issuedById,
            String issuedByName,
            LocalDateTime issuedAt,
            String status,
            LocalDateTime createdAt,
            String rejectionReason,
            BigDecimal totalAmount,
            List<PurchaseOrderItemResponse> items
    ) {
        this.id = id;
        this.poNumber = poNumber;
        this.supplierId = supplierId;
        this.supplierName = supplierName;
        this.createdById = createdById;
        this.createdByName = createdByName;
        this.approvedById = approvedById;
        this.approvedByName = approvedByName;
        this.approvedAt = approvedAt;
        this.rejectedById = rejectedById;
        this.rejectedByName = rejectedByName;
        this.rejectedAt = rejectedAt;
        this.issuedById = issuedById;
        this.issuedByName = issuedByName;
        this.issuedAt = issuedAt;
        this.status = status;
        this.createdAt = createdAt;
        this.rejectionReason = rejectionReason;
        this.totalAmount = totalAmount;
        this.items = items;
    }

    public Long getId() { return id; }
    public String getPoNumber() { return poNumber; }
    public Long getSupplierId() { return supplierId; }
    public String getSupplierName() { return supplierName; }
    public Long getCreatedById() { return createdById; }
    public String getCreatedByName() { return createdByName; }
    public Long getApprovedById() { return approvedById; }
    public String getApprovedByName() { return approvedByName; }
    public LocalDateTime getApprovedAt() { return approvedAt; }
    public Long getRejectedById() { return rejectedById; }
    public String getRejectedByName() { return rejectedByName; }
    public LocalDateTime getRejectedAt() { return rejectedAt; }
    public Long getIssuedById() { return issuedById; }
    public String getIssuedByName() { return issuedByName; }
    public LocalDateTime getIssuedAt() { return issuedAt; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public String getRejectionReason() { return rejectionReason; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public List<PurchaseOrderItemResponse> getItems() { return items; }
}
