
package com.lakshan.stockpilot.dto.repair;

import jakarta.validation.constraints.Size;

public class CompleteRepairJobRequest {

    @Size(max = 5000)
    private String repairNotes;

    public String getRepairNotes() {
        return repairNotes;
    }

    public void setRepairNotes(String repairNotes) {
        this.repairNotes = repairNotes;
    }
}
