
package com.lakshan.stockpilot.dto.repair;

import com.lakshan.stockpilot.entity.RepairJobStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class RepairJobResponse {

    private Long id;
    private String jobNumber;

    private Long warehouseId;
    private String warehouseName;

    private String customerName;
    private String customerContact;

    private String deviceType;
    private String deviceBrand;
    private String deviceModel;
    private String serialNumber;

    private String reportedIssue;
    private String accessoriesReceived;
    private String originalCondition;

    private String diagnosis;
    private String repairNotes;

    private LocalDate estimatedCompletionDate;
    private BigDecimal labourCharge;

    private RepairJobStatus status;

    private Long assignedTechnicianId;
    private String assignedTechnicianName;

    private Long createdById;
    private String createdByName;

    private Long saleId;
    private String invoiceNumber;

    private String jobNotePdfPath;

    private LocalDateTime createdAt;
    private LocalDateTime completedAt;

    private List<RepairJobPartResponse> parts;
    private List<RepairJobPhotoResponse> photos;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getJobNumber() {
        return jobNumber;
    }

    public void setJobNumber(String jobNumber) {
        this.jobNumber = jobNumber;
    }

    public Long getWarehouseId() {
        return warehouseId;
    }

    public void setWarehouseId(Long warehouseId) {
        this.warehouseId = warehouseId;
    }

    public String getWarehouseName() {
        return warehouseName;
    }

    public void setWarehouseName(String warehouseName) {
        this.warehouseName = warehouseName;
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

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getRepairNotes() {
        return repairNotes;
    }

    public void setRepairNotes(String repairNotes) {
        this.repairNotes = repairNotes;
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

    public RepairJobStatus getStatus() {
        return status;
    }

    public void setStatus(RepairJobStatus status) {
        this.status = status;
    }

    public Long getAssignedTechnicianId() {
        return assignedTechnicianId;
    }

    public void setAssignedTechnicianId(Long assignedTechnicianId) {
        this.assignedTechnicianId = assignedTechnicianId;
    }

    public String getAssignedTechnicianName() {
        return assignedTechnicianName;
    }

    public void setAssignedTechnicianName(String assignedTechnicianName) {
        this.assignedTechnicianName = assignedTechnicianName;
    }

    public Long getCreatedById() {
        return createdById;
    }

    public void setCreatedById(Long createdById) {
        this.createdById = createdById;
    }

    public String getCreatedByName() {
        return createdByName;
    }

    public void setCreatedByName(String createdByName) {
        this.createdByName = createdByName;
    }

    public Long getSaleId() {
        return saleId;
    }

    public void setSaleId(Long saleId) {
        this.saleId = saleId;
    }

    public String getInvoiceNumber() {
        return invoiceNumber;
    }

    public void setInvoiceNumber(String invoiceNumber) {
        this.invoiceNumber = invoiceNumber;
    }

    public String getJobNotePdfPath() {
        return jobNotePdfPath;
    }

    public void setJobNotePdfPath(String jobNotePdfPath) {
        this.jobNotePdfPath = jobNotePdfPath;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public List<RepairJobPartResponse> getParts() {
        return parts;
    }

    public void setParts(List<RepairJobPartResponse> parts) {
        this.parts = parts;
    }

    public List<RepairJobPhotoResponse> getPhotos() {
        return photos;
    }

    public void setPhotos(List<RepairJobPhotoResponse> photos) {
        this.photos = photos;
    }
}
