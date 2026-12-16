
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.repair.*;
import com.lakshan.stockpilot.dto.stockmovement.CreateStockMovementRequest;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.repository.*;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.lakshan.stockpilot.repository.UserRepository;
import com.lakshan.stockpilot.repository.ProductRepository;
import com.lakshan.stockpilot.repository.StockBatchRepository;
import java.nio.file.Path;

import java.time.LocalDate;
import java.util.List;

@Service
public class RepairJobService {

    private final RepairJobRepository repairJobRepository;
    private final RepairJobPartRepository repairJobPartRepository;
    private final RepairJobPhotoRepository repairJobPhotoRepository;
    private final RepairJobPartPriceHistoryRepository priceHistoryRepository;
    private final WarehouseRepository warehouseRepository;
    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final StockBatchRepository stockBatchRepository;
    private final StockMovementService stockMovementService;
    private final FileStorageService fileStorageService;

    public RepairJobService(
            RepairJobRepository repairJobRepository,
            RepairJobPartRepository repairJobPartRepository,
            RepairJobPhotoRepository repairJobPhotoRepository,
            RepairJobPartPriceHistoryRepository priceHistoryRepository,
            WarehouseRepository warehouseRepository,
            UserRepository userRepository,
            ProductRepository productRepository,
            CurrentUserService currentUserService,
            StockBatchRepository stockBatchRepository,
            StockMovementService stockMovementService,
            FileStorageService fileStorageService
    ) {
        this.repairJobRepository = repairJobRepository;
        this.repairJobPartRepository = repairJobPartRepository;
        this.repairJobPhotoRepository = repairJobPhotoRepository;
        this.priceHistoryRepository = priceHistoryRepository;
        this.warehouseRepository = warehouseRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
        this.currentUserService = currentUserService;
        this.stockBatchRepository = stockBatchRepository;
        this.stockMovementService = stockMovementService;
        this.fileStorageService = fileStorageService;
    }

    // CREATE REPAIR JOB

    @Transactional
    public RepairJobResponse createRepairJob(CreateRepairJobRequest request) {

        User currentUser = currentUserService.getCurrentUser();
        String role = currentUser.getRole().getName();

        Warehouse warehouse;

        if ("ADMIN".equals(role)) {
            warehouse = warehouseRepository.findById(request.getWarehouseId())
                    .orElseThrow(() ->
                            new IllegalArgumentException("Warehouse not found"));
        } else if ("BRANCH_MANAGER".equals(role)) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalStateException(
                        "Your account is not assigned to a warehouse"
                );
            }

            warehouse = currentUser.getWarehouse();

        } else {
            throw new IllegalStateException(
                    "You do not have permission to create repair jobs"
            );
        }

        RepairJob job = new RepairJob();

        job.setJobNumber(generateJobNumber());
        job.setWarehouse(warehouse);

        job.setCustomerName(request.getCustomerName().trim());
        job.setCustomerContact(request.getCustomerContact().trim());

        job.setDeviceType(request.getDeviceType());
        job.setDeviceBrand(request.getDeviceBrand());
        job.setDeviceModel(request.getDeviceModel());
        job.setSerialNumber(request.getSerialNumber());

        job.setReportedIssue(request.getReportedIssue());
        job.setAccessoriesReceived(request.getAccessoriesReceived());
        job.setOriginalCondition(request.getOriginalCondition());

        job.setEstimatedCompletionDate(
                request.getEstimatedCompletionDate()
        );

        job.setLabourCharge(
                request.getLabourCharge() != null
                        ? request.getLabourCharge()
                        : java.math.BigDecimal.ZERO
        );

        job.setStatus(RepairJobStatus.PENDING);
        job.setCreatedBy(currentUser);

        RepairJob savedJob = repairJobRepository.save(job);

        return mapToResponse(savedJob);
    }


    @Transactional
    public RepairJobResponse updateRepairJob(
            Long id,
            UpdateRepairJobRequest request
    ) {
        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Completed repair jobs cannot be edited"
            );
        }

        String role = currentUser.getRole().getName();

        if (!"ADMIN".equals(role)
                && !"BRANCH_MANAGER".equals(role)
                && !"TECHNICIAN".equals(role)) {
            throw new IllegalStateException(
                    "You do not have permission to update repair jobs"
            );
        }

        if ("TECHNICIAN".equals(role)) {
            if (job.getAssignedTechnician() == null
                    || !job.getAssignedTechnician().getId()
                    .equals(currentUser.getId())) {
                throw new IllegalStateException(
                        "You can only update jobs assigned to you"
                );
            }
        }

        if (request.getDiagnosis() != null) {
            job.setDiagnosis(request.getDiagnosis());
        }

        if (request.getRepairNotes() != null) {
            job.setRepairNotes(request.getRepairNotes());
        }

        if (request.getEstimatedCompletionDate() != null) {
            job.setEstimatedCompletionDate(
                    request.getEstimatedCompletionDate()
            );
        }

        if (request.getLabourCharge() != null) {
            job.setLabourCharge(request.getLabourCharge());
        }

        RepairJob savedJob = repairJobRepository.save(job);

        return mapToResponse(savedJob);
    }

    @Transactional
    public RepairJobResponse assignTechnician(
            Long jobId,
            AssignRepairTechnicianRequest request
    ) {
        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findByIdForUpdate(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        String role = currentUser.getRole().getName();

        if (!"ADMIN".equals(role) && !"BRANCH_MANAGER".equals(role)) {
            throw new IllegalStateException(
                    "You do not have permission to assign technicians"
            );
        }

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Cannot assign a technician to a completed repair job"
            );
        }

        User technician = userRepository
                .findByIdAndRole_NameAndWarehouse_IdAndActiveTrue(
                        request.getTechnicianId(),
                        "TECHNICIAN",
                        job.getWarehouse().getId()
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Active technician not found in this warehouse"
                        ));

        job.setAssignedTechnician(technician);

        RepairJob savedJob = repairJobRepository.save(job);

        return mapToResponse(savedJob);
    }

    @Transactional
    public RepairJobResponse completeRepairJob(Long jobId) {

        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findByIdForUpdate(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Repair job is already completed"
            );
        }

        String role = currentUser.getRole().getName();

        if (!"ADMIN".equals(role)
                && !"BRANCH_MANAGER".equals(role)
                && !"TECHNICIAN".equals(role)) {
            throw new IllegalStateException(
                    "You do not have permission to complete repair jobs"
            );
        }

        if ("TECHNICIAN".equals(role)) {
            if (job.getAssignedTechnician() == null
                    || !job.getAssignedTechnician().getId()
                    .equals(currentUser.getId())) {
                throw new IllegalStateException(
                        "You can only complete jobs assigned to you"
                );
            }
        }

        job.setStatus(RepairJobStatus.COMPLETED);
        job.setCompletedAt(java.time.LocalDateTime.now());

        RepairJob savedJob = repairJobRepository.save(job);

        return mapToResponse(savedJob);
    }

    @Transactional(readOnly = true)
    public List<RepairJobPartBatchPreviewResponse> previewRepairJobPartBatches(
            Long jobId,
            Long productId,
            Integer quantity
    ) {
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }

        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findById(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Cannot preview parts for a completed repair job"
            );
        }

        Product product = userProductCheck(productId);

        if (!product.isActive()) {
            throw new IllegalArgumentException("Product is inactive");
        }

        List<StockBatch> batches =
                stockBatchRepository.findAvailableBatchesByProductAndWarehouse(
                        productId,
                        job.getWarehouse().getId()
                );

        int remaining = quantity;

        List<RepairJobPartBatchPreviewResponse> result =
                new java.util.ArrayList<>();

        for (StockBatch batch : batches) {

            if (remaining <= 0) {
                break;
            }

            int quantityToUse = Math.min(
                    remaining,
                    batch.getRemainingQuantity()
            );

            RepairJobPartBatchPreviewResponse response =
                    new RepairJobPartBatchPreviewResponse();

            response.setBatchId(batch.getId());
            response.setAvailableQuantity(batch.getRemainingQuantity());
            response.setQuantityToUse(quantityToUse);
            response.setBuyingPrice(batch.getBuyingPrice());
            response.setOriginalSellingPrice(batch.getSellingPrice());
            response.setReceivedAt(batch.getReceivedAt());

            result.add(response);

            remaining -= quantityToUse;
        }

        if (remaining > 0) {
            throw new IllegalStateException(
                    "Insufficient stock. Available quantity is "
                            + (quantity - remaining)
            );
        }

        return result;
    }


    @Transactional
    public RepairJobResponse addRepairJobPart(
            Long jobId,
            AddRepairJobPartRequest request
    ) {
        User currentUser = currentUserService.getCurrentUser();

        // Lock the repair job to prevent concurrent modifications.
        RepairJob job = repairJobRepository.findByIdForUpdate(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Cannot add parts to a completed repair job"
            );
        }

        String role = currentUser.getRole().getName();

        if (!"ADMIN".equals(role)
                && !"BRANCH_MANAGER".equals(role)
                && !"TECHNICIAN".equals(role)) {
            throw new IllegalStateException(
                    "You do not have permission to add repair parts"
            );
        }

        // Validate quantity.
        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }

        // Validate technician's selling price.
        if (request.getUnitSellingPrice() == null
                || request.getUnitSellingPrice().signum() <= 0) {
            throw new IllegalArgumentException(
                    "Unit selling price must be greater than zero"
            );
        }

        // Find and validate product.
        Product product = userProductCheck(request.getProductId());

        if (!product.isActive()) {
            throw new IllegalArgumentException("Product is inactive");
        }

        // Deduct stock using the existing FIFO stock movement service.
        CreateStockMovementRequest movementRequest =
                new CreateStockMovementRequest();

        movementRequest.setProductId(product.getId());
        movementRequest.setSourceWarehouseId(job.getWarehouse().getId());
        movementRequest.setDestinationWarehouseId(null);
        movementRequest.setMovementType(MovementType.OUT);
        movementRequest.setQuantity(request.getQuantity());

        movementRequest.setBuyingPrice(null);
        movementRequest.setSellingPrice(null);

        movementRequest.setNote(
                "Replacement part for repair job " + job.getJobNumber()
        );

        StockMovement movement =
                stockMovementService.createMovement(movementRequest);

        // Save the repair part.
        RepairJobPart part = new RepairJobPart();

        part.setRepairJob(job);
        part.setProduct(product);
        part.setQuantity(request.getQuantity());

        // One common selling price entered by the technician.
        part.setUnitSellingPrice(request.getUnitSellingPrice());

        // Actual buying costs are preserved in FIFO batch allocations.
        part.setUnitBuyingPrice(null);

        part.setStockMovement(movement);
        part.setAddedBy(currentUser);

        repairJobPartRepository.save(part);

        return mapToResponse(job);
    }

    // LIST REPAIR JOBS

    @Transactional(readOnly = true)
    public List<RepairJobResponse> getRepairJobs() {

        User currentUser = currentUserService.getCurrentUser();
        String role = currentUser.getRole().getName();

        List<RepairJob> jobs;

        if ("ADMIN".equals(role)) {

            jobs = repairJobRepository.findAll(
                    Sort.by(Sort.Direction.DESC, "createdAt")
            );

        } else if ("BRANCH_MANAGER".equals(role)) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalStateException(
                        "Your account is not assigned to a warehouse"
                );
            }

            jobs = repairJobRepository
                    .findByWarehouseIdOrderByCreatedAtDesc(
                            currentUser.getWarehouse().getId()
                    );

        } else if ("TECHNICIAN".equals(role)) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalStateException(
                        "Your account is not assigned to a warehouse"
                );
            }

            jobs = repairJobRepository
                    .findByAssignedTechnicianIdAndWarehouseIdOrderByCreatedAtDesc(
                            currentUser.getId(),
                            currentUser.getWarehouse().getId()
                    );

        } else {
            throw new IllegalStateException(
                    "You do not have permission to view repair jobs"
            );
        }

        return jobs.stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET REPAIR JOB BY ID

    @Transactional(readOnly = true)
    public RepairJobResponse getRepairJobById(Long id) {

        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        return mapToResponse(job);
    }

    // CHECK WAREHOUSE / TECHNICIAN ACCESS

    private void validateJobAccess(RepairJob job, User user) {

        String role = user.getRole().getName();

        if ("ADMIN".equals(role)) {
            return;
        }

        if (user.getWarehouse() == null
                || !user.getWarehouse().getId()
                .equals(job.getWarehouse().getId())) {

            throw new IllegalStateException(
                    "You do not have access to this repair job"
            );
        }

        if ("BRANCH_MANAGER".equals(role)) {
            return;
        }

        if ("TECHNICIAN".equals(role)) {

            if (job.getAssignedTechnician() == null
                    || !job.getAssignedTechnician().getId()
                    .equals(user.getId())) {

                throw new IllegalStateException(
                        "This repair job is not assigned to you"
                );
            }

            return;
        }

        throw new IllegalStateException(
                "You do not have permission to access repair jobs"
        );
    }

    // GENERATE JOB NUMBER

    private String generateJobNumber() {

        int year = LocalDate.now().getYear();
        int sequence = 1;

        String jobNumber;

        do {
            jobNumber = String.format(
                    "RJ-%d-%05d",
                    year,
                    sequence
            );

            sequence++;

        } while (repairJobRepository.existsByJobNumber(jobNumber));

        return jobNumber;
    }

    // MAP ENTITY TO RESPONSE

    private RepairJobResponse mapToResponse(RepairJob job) {

        RepairJobResponse response = new RepairJobResponse();

        response.setId(job.getId());
        response.setJobNumber(job.getJobNumber());

        response.setWarehouseId(job.getWarehouse().getId());
        response.setWarehouseName(job.getWarehouse().getName());

        response.setCustomerName(job.getCustomerName());
        response.setCustomerContact(job.getCustomerContact());

        response.setDeviceType(job.getDeviceType());
        response.setDeviceBrand(job.getDeviceBrand());
        response.setDeviceModel(job.getDeviceModel());
        response.setSerialNumber(job.getSerialNumber());

        response.setReportedIssue(job.getReportedIssue());
        response.setAccessoriesReceived(job.getAccessoriesReceived());
        response.setOriginalCondition(job.getOriginalCondition());

        response.setDiagnosis(job.getDiagnosis());
        response.setRepairNotes(job.getRepairNotes());

        response.setEstimatedCompletionDate(
                job.getEstimatedCompletionDate()
        );

        response.setLabourCharge(job.getLabourCharge());
        response.setStatus(job.getStatus());

        if (job.getAssignedTechnician() != null) {
            response.setAssignedTechnicianId(
                    job.getAssignedTechnician().getId()
            );

            response.setAssignedTechnicianName(
                    getFullName(job.getAssignedTechnician())
            );
        }

        response.setCreatedById(job.getCreatedBy().getId());
        response.setCreatedByName(getFullName(job.getCreatedBy()));

        if (job.getSale() != null) {
            response.setSaleId(job.getSale().getId());
            response.setInvoiceNumber(job.getSale().getInvoiceNumber());
        }

        response.setJobNotePdfPath(job.getJobNotePdfPath());
        response.setCreatedAt(job.getCreatedAt());
        response.setCompletedAt(job.getCompletedAt());

        response.setParts(
                repairJobPartRepository
                        .findByRepairJobIdOrderByAddedAtAsc(job.getId())
                        .stream()
                        .map(this::mapPartToResponse)
                        .toList()
        );

        response.setPhotos(
                repairJobPhotoRepository
                        .findByRepairJobIdOrderByUploadedAtAsc(job.getId())
                        .stream()
                        .map(this::mapPhotoToResponse)
                        .toList()
        );

        return response;
    }

    private RepairJobPartResponse mapPartToResponse(RepairJobPart part) {

        RepairJobPartResponse response = new RepairJobPartResponse();

        response.setId(part.getId());
        response.setProductId(part.getProduct().getId());
        response.setProductName(part.getProduct().getName());
        response.setProductSku(part.getProduct().getSku());

        response.setQuantity(part.getQuantity());
        response.setUnitSellingPrice(part.getUnitSellingPrice());

        response.setLineTotal(
                part.getUnitSellingPrice()
                        .multiply(
                                java.math.BigDecimal.valueOf(part.getQuantity())
                        )
        );

        response.setStockMovementId(part.getStockMovement().getId());

        response.setAddedById(part.getAddedBy().getId());
        response.setAddedByName(getFullName(part.getAddedBy()));
        response.setAddedAt(part.getAddedAt());

        response.setPriceHistory(
                priceHistoryRepository
                        .findByRepairJobPartIdOrderByChangedAtDesc(part.getId())
                        .stream()
                        .map(this::mapPriceHistoryToResponse)
                        .toList()
        );

        return response;
    }

    private RepairJobPhotoResponse mapPhotoToResponse(RepairJobPhoto photo) {

        RepairJobPhotoResponse response = new RepairJobPhotoResponse();

        response.setId(photo.getId());
        response.setFilePath(photo.getFilePath());
        response.setCategory(photo.getCategory());
        response.setCaption(photo.getCaption());

        response.setUploadedById(photo.getUploadedBy().getId());
        response.setUploadedByName(getFullName(photo.getUploadedBy()));
        response.setUploadedAt(photo.getUploadedAt());

        return response;
    }

    private RepairJobPartPriceHistoryResponse mapPriceHistoryToResponse(
            RepairJobPartPriceHistory history
    ) {

        RepairJobPartPriceHistoryResponse response =
                new RepairJobPartPriceHistoryResponse();

        response.setId(history.getId());
        response.setPreviousPrice(history.getPreviousPrice());
        response.setNewPrice(history.getNewPrice());

        response.setChangedById(history.getChangedBy().getId());
        response.setChangedByName(getFullName(history.getChangedBy()));
        response.setChangedAt(history.getChangedAt());

        return response;
    }

    private String getFullName(User user) {
        return (user.getFirstName() + " " + user.getLastName()).trim();
    }

    private Product userProductCheck(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Product not found"));
    }


    @Transactional
    public RepairJobResponse reopenRepairJob(Long jobId) {

        User currentUser = currentUserService.getCurrentUser();

        if (!"ADMIN".equals(currentUser.getRole().getName())) {
            throw new IllegalStateException(
                    "Only administrators can reopen repair jobs"
            );
        }

        RepairJob job = repairJobRepository.findByIdForUpdate(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        if (job.getStatus() != RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Only completed repair jobs can be reopened"
            );
        }

        if (job.getSale() != null) {
            throw new IllegalStateException(
                    "Cannot reopen a repair job that has already been invoiced"
            );
        }

        job.setStatus(RepairJobStatus.PENDING);
        job.setCompletedAt(null);

        RepairJob savedJob = repairJobRepository.save(job);

        return mapToResponse(savedJob);
    }

    @Transactional
    public RepairJobResponse uploadRepairJobPhoto(
            Long jobId,
            org.springframework.web.multipart.MultipartFile file,
            RepairPhotoCategory category,
            String caption
    ) {

        User currentUser = currentUserService.getCurrentUser();

        RepairJob job = repairJobRepository.findById(jobId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair job not found"));

        validateJobAccess(job, currentUser);

        if (job.getStatus() == RepairJobStatus.COMPLETED) {
            throw new IllegalStateException(
                    "Cannot upload photos to a completed repair job"
            );
        }

        if (category == null) {
            throw new IllegalArgumentException(
                    "Photo category is required"
            );
        }

        String filePath = fileStorageService.storeRepairJobPhoto(
                jobId,
                file
        );

        RepairJobPhoto photo = new RepairJobPhoto();
        photo.setRepairJob(job);
        photo.setFilePath(filePath);
        photo.setCategory(category);
        photo.setCaption(
                caption != null && !caption.isBlank()
                        ? caption.trim()
                        : null
        );
        photo.setUploadedBy(currentUser);

        repairJobPhotoRepository.save(photo);

        return mapToResponse(job);
    }

    @Transactional(readOnly = true)
    public Path getRepairJobPhotoPath(Long jobId, Long photoId) {

        User currentUser = currentUserService.getCurrentUser();

        RepairJobPhoto photo = repairJobPhotoRepository.findById(photoId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Repair photo not found"));

        RepairJob job = photo.getRepairJob();

        if (!job.getId().equals(jobId)) {
            throw new IllegalArgumentException(
                    "Repair photo does not belong to this repair job"
            );
        }

        validateJobAccess(job, currentUser);

        return fileStorageService.getRepairJobPhotoPath(
                photo.getFilePath()
        );
    }
}
