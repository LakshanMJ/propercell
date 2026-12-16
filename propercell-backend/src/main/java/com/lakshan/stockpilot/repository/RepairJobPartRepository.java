
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.RepairJobPart;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairJobPartRepository extends JpaRepository<RepairJobPart, Long> {

    List<RepairJobPart> findByRepairJobIdOrderByAddedAtAsc(Long repairJobId);
}
