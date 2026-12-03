package com.lakshan.stockpilot.dto.stockmovement;

import com.lakshan.stockpilot.entity.MovementType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;

public class CreateStockMovementRequest {

    @NotNull
    private Long productId;

    private Long sourceWarehouseId;

    private Long destinationWarehouseId;

    @NotNull
    private MovementType movementType;

    @DecimalMin(value = "0.0001", message = "Buying price must be greater than zero")
    private BigDecimal buyingPrice;

    @DecimalMin(value = "0.0001", message = "Selling price must be greater than zero")
    private BigDecimal sellingPrice;

    @NotNull
    @Positive
    private Integer quantity;

    private String note;

    // Getters and setters
    public void setProductId(Long productId) {this.productId = productId;}

    public Long getProductId(){return productId;}

    public void setSourceWarehouseId(Long sourceWarehouseId) {this.sourceWarehouseId = sourceWarehouseId;}

    public Long getSourceWarehouseId(){return sourceWarehouseId;}

    public void setDestinationWarehouseId(Long destinationWarehouseId) {this.destinationWarehouseId = destinationWarehouseId;}

    public Long getDestinationWarehouseId(){return destinationWarehouseId;}

    public void setMovementType(MovementType movementType) {
        this.movementType = movementType;
    }

    public MovementType getMovementType() {
        return movementType;
    }

    public BigDecimal getBuyingPrice() {
        return buyingPrice;
    }

    public void setBuyingPrice(BigDecimal buyingPrice) {
        this.buyingPrice = buyingPrice;
    }

    public BigDecimal getSellingPrice() {
        return sellingPrice;
    }

    public void setSellingPrice(BigDecimal sellingPrice) {
        this.sellingPrice = sellingPrice;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public String getNote() {
        return note;
    }
}