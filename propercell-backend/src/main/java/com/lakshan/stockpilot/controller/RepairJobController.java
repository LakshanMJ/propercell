
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.repair.*;
import com.lakshan.stockpilot.entity.RepairPhotoCategory;
import com.lakshan.stockpilot.service.RepairJobService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.REPAIR_JOBS)
public class RepairJobController {

    private final RepairJobService repairJobService;

    public RepairJobController(RepairJobService repairJobService) {
        this.repairJobService = repairJobService;
    }

    // CREATE REPAIR JOB
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RepairJobResponse createRepairJob(
            @Valid @RequestBody CreateRepairJobRequest request
    ) {
        return repairJobService.createRepairJob(request);
    }

    // LIST REPAIR JOBS
    @GetMapping
    public List<RepairJobResponse> getRepairJobs() {
        return repairJobService.getRepairJobs();
    }

    // GET REPAIR JOB BY ID
    @GetMapping("/{id}")
    public RepairJobResponse getRepairJobById(
            @PathVariable Long id
    ) {
        return repairJobService.getRepairJobById(id);
    }

    // UPDATE REPAIR JOB
    @PutMapping("/{id}")
    public RepairJobResponse updateRepairJob(
            @PathVariable Long id,
            @Valid @RequestBody UpdateRepairJobRequest request
    ) {
        return repairJobService.updateRepairJob(id, request);
    }

    // ASSIGN TECHNICIAN
    @PutMapping("/{jobId}/technician")
    public RepairJobResponse assignTechnician(
            @PathVariable Long jobId,
            @Valid @RequestBody AssignRepairTechnicianRequest request
    ) {
        return repairJobService.assignTechnician(jobId, request);
    }

    // PREVIEW FIFO BATCHES
    @GetMapping("/{jobId}/parts/batch-preview")
    public List<RepairJobPartBatchPreviewResponse> previewRepairJobPartBatches(
            @PathVariable Long jobId,
            @RequestParam Long productId,
            @RequestParam Integer quantity
    ) {
        return repairJobService.previewRepairJobPartBatches(
                jobId,
                productId,
                quantity
        );
    }

    // ADD REPLACEMENT PART
    @PostMapping("/{jobId}/parts")
    @ResponseStatus(HttpStatus.CREATED)
    public RepairJobResponse addRepairJobPart(
            @PathVariable Long jobId,
            @Valid @RequestBody AddRepairJobPartRequest request
    ) {
        return repairJobService.addRepairJobPart(jobId, request);
    }

    // COMPLETE REPAIR JOB
    @PutMapping("/{jobId}/complete")
    public RepairJobResponse completeRepairJob(
            @PathVariable Long jobId
    ) {
        return repairJobService.completeRepairJob(jobId);
    }

    // REOPEN REPAIR JOB
    @PutMapping("/{jobId}/reopen")
    public RepairJobResponse reopenRepairJob(
            @PathVariable Long jobId
    ) {
        return repairJobService.reopenRepairJob(jobId);
    }

    // UPLOAD REPAIR JOB PHOTO
    @PostMapping(
            value = "/{jobId}/photos",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.CREATED)
    public RepairJobResponse uploadRepairJobPhoto(
            @PathVariable Long jobId,
            @RequestPart("file") MultipartFile file,
            @RequestPart("category") RepairPhotoCategory category,
            @RequestPart(value = "caption", required = false) String caption
    ) {
        return repairJobService.uploadRepairJobPhoto(
                jobId,
                file,
                category,
                caption
        );
    }

    // GET REPAIR JOB PHOTO
    @GetMapping("/{jobId}/photos/{photoId}/image")
    public ResponseEntity<Resource> getRepairJobPhoto(
            @PathVariable Long jobId,
            @PathVariable Long photoId
    ) throws IOException {

        Path imagePath = repairJobService.getRepairJobPhotoPath(
                jobId,
                photoId
        );

        Resource resource = new UrlResource(imagePath.toUri());

        String contentType = Files.probeContentType(imagePath);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        contentType != null
                                ? contentType
                                : "application/octet-stream"
                ))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(resource);
    }
}
