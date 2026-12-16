
package com.lakshan.stockpilot.dto.sale;

import com.lakshan.stockpilot.dto.saleitem.CreateSaleItemRequest;
import com.lakshan.stockpilot.entity.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class CreateSaleRequest {

    @NotBlank
    @Size(max = 150)
    private String customerName;

    @Size(max = 30)
    private String customerPhone;

    @Email
    @Size(max = 150)
    private String customerEmail;

    @NotNull
    private Long warehouseId;

    // Optional: identifies a repair job being invoiced.
    private Long repairJobId;

    private LocalDateTime saleDate;

    @NotNull
    @DecimalMin("0.0")
    private BigDecimal discount = BigDecimal.ZERO;

    @NotNull
    private PaymentMethod paymentMethod;

    @NotNull
    @DecimalMin("0.0")
    private BigDecimal amountPaid = BigDecimal.ZERO;

    @Size(max = 1000)
    private String notes;

    @Valid
    private List<CreateSaleItemRequest> items;

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public void setWarehouseId(Long warehouseId) {
        this.warehouseId = warehouseId;
    }

    public Long getRepairJobId() {
        return repairJobId;
    }

    public void setRepairJobId(Long repairJobId) {
        this.repairJobId = repairJobId;
    }

    public LocalDateTime getSaleDate() {
        return saleDate;
    }

    public void setSaleDate(LocalDateTime saleDate) {
        this.saleDate = saleDate;
    }

    public BigDecimal getDiscount() {
        return discount;
    }

    public void setDiscount(BigDecimal discount) {
        this.discount = discount;
    }

    public PaymentMethod getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(PaymentMethod paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public BigDecimal getAmountPaid() {
        return amountPaid;
    }

    public void setAmountPaid(BigDecimal amountPaid) {
        this.amountPaid = amountPaid;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public List<CreateSaleItemRequest> getItems() {
        return items;
    }

    public void setItems(List<CreateSaleItemRequest> items) {
        this.items = items;
    }
}
