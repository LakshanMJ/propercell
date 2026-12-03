
package com.lakshan.stockpilot.dto.sale;

import com.lakshan.stockpilot.dto.saleitem.SaleItemResponse;
import com.lakshan.stockpilot.entity.PaymentMethod;
import com.lakshan.stockpilot.entity.PaymentStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class SaleResponse {

    private Long id;
    private String invoiceNumber;

    private String customerName;
    private String customerPhone;
    private String customerEmail;

    private Long warehouseId;
    private String warehouseName;

    private Long createdById;
    private String createdByName;

    private LocalDateTime saleDate;
    private LocalDateTime createdAt;

    private BigDecimal subtotal;
    private BigDecimal discount;
    private BigDecimal grandTotal;

    private PaymentMethod paymentMethod;
    private PaymentStatus paymentStatus;
    private BigDecimal amountPaid;
    private BigDecimal balance;

    private String notes;

    private List<SaleItemResponse> items;

    public SaleResponse() {
    }

    public SaleResponse(
            Long id,
            String invoiceNumber,
            String customerName,
            String customerPhone,
            String customerEmail,
            Long warehouseId,
            String warehouseName,
            Long createdById,
            String createdByName,
            LocalDateTime saleDate,
            LocalDateTime createdAt,
            BigDecimal subtotal,
            BigDecimal discount,
            BigDecimal grandTotal,
            PaymentMethod paymentMethod,
            PaymentStatus paymentStatus,
            BigDecimal amountPaid,
            BigDecimal balance,
            String notes,
            List<SaleItemResponse> items
    ) {
        this.id = id;
        this.invoiceNumber = invoiceNumber;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.customerEmail = customerEmail;
        this.warehouseId = warehouseId;
        this.warehouseName = warehouseName;
        this.createdById = createdById;
        this.createdByName = createdByName;
        this.saleDate = saleDate;
        this.createdAt = createdAt;
        this.subtotal = subtotal;
        this.discount = discount;
        this.grandTotal = grandTotal;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.amountPaid = amountPaid;
        this.balance = balance;
        this.notes = notes;
        this.items = items;
    }

    public Long getId() { return id; }
    public String getInvoiceNumber() { return invoiceNumber; }
    public String getCustomerName() { return customerName; }
    public String getCustomerPhone() { return customerPhone; }
    public String getCustomerEmail() { return customerEmail; }
    public Long getWarehouseId() { return warehouseId; }
    public String getWarehouseName() { return warehouseName; }
    public Long getCreatedById() { return createdById; }
    public String getCreatedByName() { return createdByName; }
    public LocalDateTime getSaleDate() { return saleDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getDiscount() { return discount; }
    public BigDecimal getGrandTotal() { return grandTotal; }
    public PaymentMethod getPaymentMethod() { return paymentMethod; }
    public PaymentStatus getPaymentStatus() { return paymentStatus; }
    public BigDecimal getAmountPaid() { return amountPaid; }
    public BigDecimal getBalance() { return balance; }
    public String getNotes() { return notes; }
    public List<SaleItemResponse> getItems() { return items; }
}
