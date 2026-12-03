
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.purchaserequisition.CreatePurchaseRequisitionRequest;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.lakshan.stockpilot.dto.purchaserequisition.PurchaseRequisitionResponse;
import com.lakshan.stockpilot.dto.purchaserequisition.PurchaseRequisitionItemResponse;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

@Service
public class PurchaseRequisitionService {

    private final PurchaseRequisitionRepository purchaseRequisitionRepository;
    private final PurchaseRequisitionItemRepository purchaseRequisitionItemRepository;
    private final ProductRepository productRepository;
    private final CurrentUserService currentUserService;
    private final WarehouseRepository warehouseRepository;

    public PurchaseRequisitionService(
            PurchaseRequisitionRepository purchaseRequisitionRepository,
            PurchaseRequisitionItemRepository purchaseRequisitionItemRepository,
            ProductRepository productRepository,
            CurrentUserService currentUserService,
            WarehouseRepository warehouseRepository) {

        this.purchaseRequisitionRepository = purchaseRequisitionRepository;
        this.purchaseRequisitionItemRepository = purchaseRequisitionItemRepository;
        this.productRepository = productRepository;
        this.currentUserService = currentUserService;
        this.warehouseRepository = warehouseRepository;
    }

    @Transactional
    public PurchaseRequisitionResponse createPurchaseRequisition(
            CreatePurchaseRequisitionRequest request) {

        User currentUser = currentUserService.getCurrentUser();

        String roleName = currentUser.getRole().getName();

        Warehouse warehouse;

        if (roleName.equals("BRANCH_MANAGER")) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalStateException(
                        "Your account does not have an assigned warehouse"
                );
            }

            warehouse = currentUser.getWarehouse();

            if (request.getWarehouseId() != null &&
                    !request.getWarehouseId().equals(warehouse.getId())) {
                throw new IllegalArgumentException(
                        "You can only create requisitions for your assigned warehouse"
                );
            }

        } else if (roleName.equals("ADMIN")) {

            if (request.getWarehouseId() == null) {
                throw new IllegalArgumentException(
                        "Warehouse ID is required for admin requisitions"
                );
            }

            warehouse = warehouseRepository.findById(request.getWarehouseId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Warehouse not found")
                    );

        } else {
            throw new IllegalArgumentException(
                    "Only branch managers and admins can create purchase requisitions"
            );
        }

        PurchaseRequisition requisition = new PurchaseRequisition();

        requisition.setWarehouse(warehouse);
        requisition.setRequestedBy(currentUser);
        requisition.setStatus(PurchaseRequisitionStatus.PENDING);
        requisition.setCreatedAt(java.time.LocalDateTime.now());
        requisition.setNotes(request.getNotes());

        PurchaseRequisition savedRequisition =
                purchaseRequisitionRepository.save(requisition);

        for (var itemRequest : request.getItems()) {

            Product product = productRepository.findById(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Product not found")
                    );

            PurchaseRequisitionItem item = new PurchaseRequisitionItem();

            item.setPurchaseRequisition(savedRequisition);
            item.setProduct(product);
            item.setRequestedQuantity(itemRequest.getRequestedQuantity());

            purchaseRequisitionItemRepository.save(item);
        }

        return mapToResponse(savedRequisition);
    }

    @Transactional(readOnly = true)
    public Page<PurchaseRequisitionResponse> getPurchaseRequisitions(
            int page,
            int size,
            String sortBy,
            String direction,
            String search,
            Long warehouseId,
            PurchaseRequisitionStatus status
    ) {

        User currentUser = currentUserService.getCurrentUser();

        if (!currentUser.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (currentUser.getRole() == null ||
                !currentUser.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName) &&
                !"BRANCH_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to view purchase requisitions");
        }

        if (page < 0) {
            throw new IllegalArgumentException(
                    "Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100");
        }

        List<String> allowedSortFields = List.of(
                "id",
                "createdAt",
                "status"
        );

        if (!allowedSortFields.contains(sortBy)) {
            throw new IllegalArgumentException(
                    "Invalid sort field: " + sortBy);
        }

        Sort.Direction sortDirection;

        try {
            sortDirection = Sort.Direction.fromString(direction);
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException(
                    "Invalid sort direction: " + direction);
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by(sortDirection, sortBy)
        );

        // Branch managers are always restricted to their assigned warehouse.
        if ("BRANCH_MANAGER".equals(roleName)) {

            if (currentUser.getWarehouse() == null ||
                    currentUser.getWarehouse().getId() == null) {
                throw new IllegalArgumentException(
                        "No warehouse is assigned to this branch manager");
            }

            warehouseId = currentUser.getWarehouse().getId();
        }

        Page<PurchaseRequisition> requisitionsPage =
                purchaseRequisitionRepository.searchPurchaseRequisitions(
                        search,
                        warehouseId,
                        status,
                        pageable
                );

        return requisitionsPage.map(this::mapToResponse);
    }

    @Transactional(readOnly = true)
    public PurchaseRequisitionResponse getPurchaseRequisitionById(Long id) {

        User currentUser = currentUserService.getCurrentUser();

        if (!currentUser.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (currentUser.getRole() == null ||
                !currentUser.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName) &&
                !"BRANCH_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to view purchase requisitions");
        }

        PurchaseRequisition requisition =
                purchaseRequisitionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase requisition not found"));

        // Branch managers can only view requisitions belonging to their warehouse.
        if ("BRANCH_MANAGER".equals(roleName)) {

            if (currentUser.getWarehouse() == null ||
                    currentUser.getWarehouse().getId() == null ||
                    !currentUser.getWarehouse().getId().equals(
                            requisition.getWarehouse().getId())) {

                throw new ResourceNotFoundException(
                        "Purchase requisition not found");
            }
        }

        return mapToResponse(requisition);
    }

    @Transactional
    public PurchaseRequisitionResponse approvePurchaseRequisition(Long id) {

        User reviewer = currentUserService.getCurrentUser();

        validateRequisitionReviewer(reviewer);

        PurchaseRequisition requisition =
                purchaseRequisitionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase requisition not found"));

        if (requisition.getStatus() != PurchaseRequisitionStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending requisitions can be approved");
        }

        requisition.setStatus(PurchaseRequisitionStatus.APPROVED);
        requisition.setReviewedBy(reviewer);
        requisition.setReviewedAt(java.time.LocalDateTime.now());
        requisition.setRejectionReason(null);

        PurchaseRequisition saved =
                purchaseRequisitionRepository.save(requisition);

        return mapToResponse(saved);
    }

    @Transactional
    public PurchaseRequisitionResponse rejectPurchaseRequisition(
            Long id,
            String reason) {

        User reviewer = currentUserService.getCurrentUser();

        validateRequisitionReviewer(reviewer);

        if (reason == null || reason.isBlank()) {
            throw new IllegalArgumentException(
                    "Rejection reason is required");
        }

        if (reason.length() > 500) {
            throw new IllegalArgumentException(
                    "Rejection reason cannot exceed 500 characters");
        }

        PurchaseRequisition requisition =
                purchaseRequisitionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResourceNotFoundException(
                                        "Purchase requisition not found"));

        if (requisition.getStatus() != PurchaseRequisitionStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Only pending requisitions can be rejected");
        }

        requisition.setStatus(PurchaseRequisitionStatus.REJECTED);
        requisition.setReviewedBy(reviewer);
        requisition.setReviewedAt(java.time.LocalDateTime.now());
        requisition.setRejectionReason(reason.trim());

        PurchaseRequisition saved =
                purchaseRequisitionRepository.save(requisition);

        return mapToResponse(saved);
    }

    private PurchaseRequisitionResponse mapToResponse(
            PurchaseRequisition requisition) {

        List<PurchaseRequisitionItemResponse> items =
                purchaseRequisitionItemRepository
                        .findByPurchaseRequisitionId(requisition.getId())
                        .stream()
                        .map(item -> new PurchaseRequisitionItemResponse(
                                item.getId(),
                                item.getProduct().getId(),
                                item.getProduct().getName(),
                                item.getRequestedQuantity()
                        ))
                        .toList();

        User reviewer = requisition.getReviewedBy();

        Long reviewedById = reviewer != null
                ? reviewer.getId()
                : null;

        String reviewedByName = reviewer != null
                ? reviewer.getFirstName() + " " + reviewer.getLastName()
                : null;

        return new PurchaseRequisitionResponse(
                requisition.getId(),
                requisition.getWarehouse().getId(),
                requisition.getWarehouse().getName(),
                requisition.getRequestedBy().getId(),
                requisition.getRequestedBy().getFirstName()
                        + " " + requisition.getRequestedBy().getLastName(),
                requisition.getStatus().name(),
                requisition.getNotes(),
                requisition.getCreatedAt(),
                reviewedById,
                reviewedByName,
                requisition.getReviewedAt(),
                requisition.getRejectionReason(),
                items
        );
    }

    private void validateRequisitionReviewer(User user) {

        if (!user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }

        String roleName = user.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing managers can review requisitions");
        }
    }
}
