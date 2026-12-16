
package com.lakshan.stockpilot.dto.repair;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class CreateRepairJobRequest {

    @NotNull
    private Long warehouseId;

    @NotBlank
    @Size(max = 150)
    private String customerName;

    @NotBlank
    @Size(max = 30)
    private String customerContact;

    @NotBlank
    @Size(max = 50)
    private String deviceType;

    @Size(max = 100)
    private String deviceBrand;

    @Size(max = 150)
    private String deviceModel;

    @Size(max = 150)
    private String serialNumber;

    @NotBlank
    @Size(max = 2000)
    private String reportedIssue;

    @Size(max = 1000)
    private String accessoriesReceived;

    @Size(max = 2000)
    private String originalCondition;

    private LocalDate estimatedCompletionDate;

    @DecimalMin(value = "0.0000")
    private BigDecimal labourCharge = BigDecimal.ZERO;

    public Long getWarehouseId() {
        return warehouseId;
    }

    public void setWarehouseId(Long warehouseId) {
        this.warehouseId = warehouseId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerContact() {
        return customerContact;
    }

    public void setCustomerContact(String customerContact) {
        this.customerContact = customerContact;
    }

    public String getDeviceType() {
        return deviceType;
    }

    public void setDeviceType(String deviceType) {
        this.deviceType = deviceType;
    }

    public String getDeviceBrand() {
        return deviceBrand;
    }

    public void setDeviceBrand(String deviceBrand) {
        this.deviceBrand = deviceBrand;
    }

    public String getDeviceModel() {
        return deviceModel;
    }

    public void setDeviceModel(String deviceModel) {
        this.deviceModel = deviceModel;
    }

    public String getSerialNumber() {
        return serialNumber;
    }

    public void setSerialNumber(String serialNumber) {
        this.serialNumber = serialNumber;
    }

    public String getReportedIssue() {
        return reportedIssue;
    }

    public void setReportedIssue(String reportedIssue) {
        this.reportedIssue = reportedIssue;
    }

    public String getAccessoriesReceived() {
        return accessoriesReceived;
    }

    public void setAccessoriesReceived(String accessoriesReceived) {
        this.accessoriesReceived = accessoriesReceived;
    }

    public String getOriginalCondition() {
        return originalCondition;
    }

    public void setOriginalCondition(String originalCondition) {
        this.originalCondition = originalCondition;
    }

    public LocalDate getEstimatedCompletionDate() {
        return estimatedCompletionDate;
    }

    public void setEstimatedCompletionDate(LocalDate estimatedCompletionDate) {
        this.estimatedCompletionDate = estimatedCompletionDate;
    }

    public BigDecimal getLabourCharge() {
        return labourCharge;
    }

    public void setLabourCharge(BigDecimal labourCharge) {
        this.labourCharge = labourCharge;
    }
}
