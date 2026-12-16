
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.RepairJobPhoto;
import com.lakshan.stockpilot.entity.RepairPhotoCategory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface RepairJobPhotoRepository extends JpaRepository<RepairJobPhoto, Long> {

    List<RepairJobPhoto> findByRepairJobIdOrderByUploadedAtAsc(Long repairJobId);

    List<RepairJobPhoto> findByRepairJobIdAndCategoryOrderByUploadedAtAsc(
            Long repairJobId,
            RepairPhotoCategory category
    );
}
