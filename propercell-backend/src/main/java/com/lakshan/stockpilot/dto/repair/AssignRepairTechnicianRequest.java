
package com.lakshan.stockpilot.dto.repair;

import jakarta.validation.constraints.NotNull;

public class AssignRepairTechnicianRequest {

    @NotNull(message = "Technician is required")
    private Long technicianId;

    public Long getTechnicianId() {
        return technicianId;
    }

    public void setTechnicianId(Long technicianId) {
        this.technicianId = technicianId;
    }
}
