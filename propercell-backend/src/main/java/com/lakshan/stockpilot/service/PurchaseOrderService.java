
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.purchaseorder.*;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.Year;
import java.time.ZoneId;
import java.util.*;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Service
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderItemRepository purchaseOrderItemRepository;
    private final PurchaseOrderAllocationRepository purchaseOrderAllocationRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final PurchaseRequisitionItemRepository purchaseRequisitionItemRepository;
    private final CurrentUserService currentUserService;
    private final PurchaseOrderPdfService purchaseOrderPdfService;

    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository,
            PurchaseOrderItemRepository purchaseOrderItemRepository,
            PurchaseOrderAllocationRepository purchaseOrderAllocationRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository,
            PurchaseRequisitionItemRepository purchaseRequisitionItemRepository,
            CurrentUserService currentUserService,
            PurchaseOrderPdfService purchaseOrderPdfService
    ) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseOrderItemRepository = purchaseOrderItemRepository;
        this.purchaseOrderAllocationRepository = purchaseOrderAllocationRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.purchaseRequisitionItemRepository = purchaseRequisitionItemRepository;
        this.currentUserService = currentUserService;
        this.purchaseOrderPdfService = purchaseOrderPdfService;
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrderEligibleRequisitionItemResponse>
    getEligibleRequisitionItems() {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_OFFICER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing officers can view eligible requisition items"
            );
        }

        List<PurchaseRequisitionItem> requisitionItems =
                purchaseRequisitionItemRepository
                        .findEligibleItemsForPurchaseOrder();

        List<PurchaseOrderEligibleRequisitionItemResponse> response =
                new ArrayList<>();

        for (PurchaseRequisitionItem item : requisitionItems) {

            Long orderedQuantity =
                    purchaseOrderAllocationRepository
                            .getTotalOrderedQuantityByRequisitionItemId(
                                    item.getId()
                            );

            if (orderedQuantity == null) {
                orderedQuantity = 0L;
            }

            long remainingQuantity =
                    item.getRequestedQuantity() - orderedQuantity;

            if (remainingQuantity <= 0) {
                continue;
            }

            PurchaseRequisition requisition =
                    item.getPurchaseRequisition();

            Product product = item.getProduct();

            response.add(
                    new PurchaseOrderEligibleRequisitionItemResponse(
                            requisition.getId(),
                            requisition.getStatus().name(),
                            item.getId(),
                            requisition.getWarehouse().getId(),
                            requisition.getWarehouse().getName(),
                            product.getId(),
                            product.getName(),
                            product.getSku(),
                            item.getRequestedQuantity(),
                            orderedQuantity,
                            remainingQuantity
                    )
            );
        }

        return response;
    }

    @Transactional
    public PurchaseOrderResponse createPurchaseOrder(
            CreatePurchaseOrderRequest request
    ) {

        User currentUser = currentUserService.getCurrentUser();

        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_OFFICER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing officers can create purchase orders"
            );
        }

        if (request == null || request.getSupplierId() == null ||
                request.getItems() == null || request.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "Supplier and at least one product are required"
            );
        }

        Supplier supplier = supplierRepository
                .findByIdAndActiveTrue(request.getSupplierId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Active supplier not found"
                        )
                );

        // Prevent duplicate product lines and duplicate PR allocations.
        Set<Long> productIds = new HashSet<>();
        Set<Long> requisitionItemIds = new HashSet<>();

        List<Long> idsToLock = new ArrayList<>();

        for (CreatePurchaseOrderItemRequest itemRequest : request.getItems()) {

            if (itemRequest == null ||
                    itemRequest.getProductId() == null ||
                    itemRequest.getUnitBuyingPrice() == null ||
                    itemRequest.getAllocations() == null ||
                    itemRequest.getAllocations().isEmpty()) {
                throw new IllegalArgumentException(
                        "Every PO item must contain a product, buying price and allocations"
                );
            }

            if (!productIds.add(itemRequest.getProductId())) {
                throw new IllegalArgumentException(
                        "A product can only appear once in a purchase order"
                );
            }

            if (itemRequest.getUnitBuyingPrice().compareTo(BigDecimal.ZERO) <= 0) {
                throw new IllegalArgumentException(
                        "Buying price must be greater than zero"
                );
            }

            for (CreatePurchaseOrderAllocationRequest allocation
                    : itemRequest.getAllocations()) {

                if (allocation == null ||
                        allocation.getPurchaseRequisitionItemId() == null ||
                        allocation.getAllocatedQuantity() == null ||
                        allocation.getAllocatedQuantity() <= 0) {
                    throw new IllegalArgumentException(
                            "Every allocation must have a valid PR item and positive quantity"
                    );
                }

                Long requisitionItemId =
                        allocation.getPurchaseRequisitionItemId();

                if (!requisitionItemIds.add(requisitionItemId)) {
                    throw new IllegalArgumentException(
                            "A PR item can only be allocated once within a purchase order"
                    );
                }

                idsToLock.add(requisitionItemId);
            }
        }

        // Lock PR items in consistent ID order to reduce deadlock risk.
        idsToLock.sort(Long::compareTo);

        Map<Long, PurchaseRequisitionItem> lockedItems = new HashMap<>();

        for (Long id : idsToLock) {

            PurchaseRequisitionItem requisitionItem =
                    purchaseRequisitionItemRepository.findByIdForUpdate(id)
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Purchase requisition item not found: " + id
                                    )
                            );

            lockedItems.put(id, requisitionItem);
        }

        // Validate every allocation against its original PR item.
        for (CreatePurchaseOrderItemRequest itemRequest : request.getItems()) {

            Product product = productRepository
                    .findByIdAndActiveTrue(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Active product not found: " +
                                            itemRequest.getProductId()
                            )
                    );

            long totalAllocated = 0;

            for (CreatePurchaseOrderAllocationRequest allocation
                    : itemRequest.getAllocations()) {

                PurchaseRequisitionItem requisitionItem =
                        lockedItems.get(
                                allocation.getPurchaseRequisitionItemId()
                        );

                if (!Objects.equals(
                        requisitionItem.getProduct().getId(),
                        product.getId()
                )) {
                    throw new IllegalArgumentException(
                            "The selected PR item does not belong to product: " +
                                    product.getName()
                    );
                }

                PurchaseRequisition requisition =
                        requisitionItem.getPurchaseRequisition();

                PurchaseRequisitionStatus requisitionStatus =
                        requisition.getStatus();

                if (requisitionStatus != PurchaseRequisitionStatus.APPROVED &&
                        requisitionStatus != PurchaseRequisitionStatus.PARTIALLY_ORDERED) {
                    throw new IllegalArgumentException(
                            "Only approved or partially ordered requisitions can be allocated"
                    );
                }

                Long alreadyAllocated =
                        purchaseOrderAllocationRepository
                                .getTotalOrderedQuantityByRequisitionItemId(
                                        requisitionItem.getId()
                                );

                if (alreadyAllocated == null) {
                    alreadyAllocated = 0L;
                }

                long remainingQuantity =
                        requisitionItem.getRequestedQuantity() - alreadyAllocated;

                if (allocation.getAllocatedQuantity() > remainingQuantity) {
                    throw new IllegalArgumentException(
                            "Allocation exceeds remaining quantity for PR item ID: " +
                                    requisitionItem.getId() +
                                    ". Remaining quantity: " + remainingQuantity
                    );
                }

                totalAllocated += allocation.getAllocatedQuantity();
            }

            if (totalAllocated > Integer.MAX_VALUE) {
                throw new IllegalArgumentException(
                        "Total ordered quantity is too large"
                );
            }
        }

        // Create PO header.
        PurchaseOrder purchaseOrder = new PurchaseOrder();

        purchaseOrder.setSupplier(supplier);
        purchaseOrder.setCreatedBy(currentUser);
        purchaseOrder.setStatus(PurchaseOrderStatus.PENDING_APPROVAL);
        purchaseOrder.setCreatedAt(LocalDateTime.now());

        // Save first to obtain the database-generated ID.
        PurchaseOrder savedOrder =
                purchaseOrderRepository.save(purchaseOrder);

        // Generate human-readable PO number.
        int currentYear = Year.now(
                ZoneId.of("Asia/Colombo")
        ).getValue();

        String poNumber = String.format(
                "PO-%d-%05d",
                currentYear,
                savedOrder.getId()
        );

        savedOrder.setPoNumber(poNumber);

        // Create product lines and their warehouse allocations.
        for (CreatePurchaseOrderItemRequest itemRequest : request.getItems()) {

            Product product = productRepository
                    .findByIdAndActiveTrue(itemRequest.getProductId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Active product not found"
                            )
                    );

            int orderedQuantity = itemRequest.getAllocations()
                    .stream()
                    .mapToInt(
                            CreatePurchaseOrderAllocationRequest::getAllocatedQuantity
                    )
                    .sum();

            PurchaseOrderItem orderItem = new PurchaseOrderItem();

            orderItem.setPurchaseOrder(savedOrder);
            orderItem.setProduct(product);
            orderItem.setOrderedQuantity(orderedQuantity);
            orderItem.setUnitBuyingPrice(
                    itemRequest.getUnitBuyingPrice()
            );

            PurchaseOrderItem savedItem =
                    purchaseOrderItemRepository.save(orderItem);

            for (CreatePurchaseOrderAllocationRequest allocation
                    : itemRequest.getAllocations()) {

                PurchaseRequisitionItem requisitionItem =
                        lockedItems.get(
                                allocation.getPurchaseRequisitionItemId()
                        );

                PurchaseRequisition requisition =
                        requisitionItem.getPurchaseRequisition();

                PurchaseOrderAllocation poAllocation =
                        new PurchaseOrderAllocation();

                poAllocation.setPurchaseOrderItem(savedItem);
                poAllocation.setPurchaseRequisition(requisition);
                poAllocation.setPurchaseRequisitionItem(requisitionItem);
                poAllocation.setWarehouse(requisition.getWarehouse());
                poAllocation.setAllocatedQuantity(
                        allocation.getAllocatedQuantity()
                );

                purchaseOrderAllocationRepository.save(poAllocation);
            }
        }

        return mapToResponse(savedOrder);
    }

    @Transactional
    public PurchaseOrderResponse approvePurchaseOrder(Long purchaseOrderId) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing managers can approve purchase orders"
            );
        }

        PurchaseOrder purchaseOrder = purchaseOrderRepository
                .findByIdForUpdate(purchaseOrderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.PENDING_APPROVAL) {
            throw new IllegalArgumentException(
                    "Only pending purchase orders can be approved"
            );
        }

        purchaseOrder.setStatus(PurchaseOrderStatus.APPROVED);
        purchaseOrder.setApprovedBy(currentUser);
        purchaseOrder.setApprovedAt(LocalDateTime.now());

        purchaseOrderRepository.save(purchaseOrder);

        PurchaseOrderResponse response = mapToResponse(purchaseOrder);

        String pdfFileName = purchaseOrderPdfService.generateAndStore(
                response,
                purchaseOrder.getSupplier()
        );

        purchaseOrder.setPdfFileName(pdfFileName);
        purchaseOrderRepository.save(purchaseOrder);

        return response;
    }

    @Transactional
    public PurchaseOrderResponse rejectPurchaseOrder(
            Long purchaseOrderId,
            RejectPurchaseOrderRequest request
    ) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing managers can reject purchase orders"
            );
        }

        if (request == null || request.getReason() == null ||
                request.getReason().isBlank()) {
            throw new IllegalArgumentException(
                    "Rejection reason is required"
            );
        }

        PurchaseOrder purchaseOrder = purchaseOrderRepository
                .findByIdForUpdate(purchaseOrderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.PENDING_APPROVAL) {
            throw new IllegalArgumentException(
                    "Only pending purchase orders can be rejected"
            );
        }

        purchaseOrder.setStatus(PurchaseOrderStatus.REJECTED);
        purchaseOrder.setRejectedBy(currentUser);
        purchaseOrder.setRejectedAt(LocalDateTime.now());
        purchaseOrder.setRejectionReason(request.getReason().trim());

        purchaseOrderRepository.save(purchaseOrder);

        return mapToResponse(purchaseOrder);
    }


    @Transactional(readOnly = true)
    public Page<PurchaseOrderResponse> getPurchaseOrders(
            String search,
            PurchaseOrderStatus status,
            Pageable pageable
    ) {
        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();
        String normalizedSearch = (search == null || search.isBlank())
                ? ""
                : search.trim();

        if (isHeadOfficeRole(roleName)) {
            return purchaseOrderRepository.searchPurchaseOrders(
                    normalizedSearch, status, pageable
            ).map(this::mapToResponse);
        }

        if (isWarehouseRole(roleName)) {
            if (currentUser.getWarehouse() == null) {
                throw new IllegalArgumentException(
                        "Your account is not assigned to a warehouse"
                );
            }

            Long warehouseId = currentUser.getWarehouse().getId();

            return purchaseOrderRepository.searchPurchaseOrdersByWarehouse(
                    normalizedSearch, status, warehouseId, pageable
            ).map(po -> mapToWarehouseResponse(po, warehouseId));
        }

        throw new IllegalArgumentException(
                "You do not have permission to view purchase orders"
        );
    }

    @Transactional(readOnly = true)
    public PurchaseOrderResponse getPurchaseOrderById(Long purchaseOrderId) {
        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        PurchaseOrder purchaseOrder = purchaseOrderRepository
                .findById(purchaseOrderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (isHeadOfficeRole(roleName)) {
            return mapToResponse(purchaseOrder);
        }

        if (isWarehouseRole(roleName)) {
            if (currentUser.getWarehouse() == null) {
                throw new IllegalArgumentException(
                        "Your account is not assigned to a warehouse"
                );
            }

            Long warehouseId = currentUser.getWarehouse().getId();

            boolean hasAllocation = purchaseOrderItemRepository
                    .findByPurchaseOrderId(purchaseOrderId)
                    .stream()
                    .anyMatch(item ->
                            !purchaseOrderAllocationRepository
                                    .findByPurchaseOrderItemIdAndWarehouseId(
                                            item.getId(), warehouseId
                                    ).isEmpty()
                    );

            if (!hasAllocation) {
                throw new ResourceNotFoundException("Purchase order not found");
            }

            return mapToWarehouseResponse(purchaseOrder, warehouseId);
        }

        throw new IllegalArgumentException(
                "You do not have permission to view purchase orders"
        );
    }

    private boolean isHeadOfficeRole(String roleName) {
        return "ADMIN".equals(roleName)
                || "PURCHASING_MANAGER".equals(roleName)
                || "PURCHASING_OFFICER".equals(roleName);
    }

    private boolean isWarehouseRole(String roleName) {
        return "BRANCH_MANAGER".equals(roleName)
                || "WAREHOUSE_STAFF".equals(roleName);
    }

    private PurchaseOrderResponse mapToWarehouseResponse(
            PurchaseOrder purchaseOrder,
            Long warehouseId
    ) {
        List<PurchaseOrderItemResponse> items =
                purchaseOrderItemRepository
                        .findByPurchaseOrderId(purchaseOrder.getId())
                        .stream()
                        .map(item -> {
                            List<PurchaseOrderAllocation> warehouseAllocations =
                                    purchaseOrderAllocationRepository
                                            .findByPurchaseOrderItemIdAndWarehouseId(
                                                    item.getId(), warehouseId
                                            );

                            if (warehouseAllocations.isEmpty()) {
                                return null;
                            }

                            List<PurchaseOrderAllocationResponse> allocations =
                                    warehouseAllocations.stream()
                                            .map(allocation ->
                                                    new PurchaseOrderAllocationResponse(
                                                            allocation.getId(),
                                                            allocation.getPurchaseRequisition().getId(),
                                                            allocation.getPurchaseRequisitionItem().getId(),
                                                            allocation.getWarehouse().getId(),
                                                            allocation.getWarehouse().getName(),
                                                            allocation.getAllocatedQuantity()
                                                    )
                                            )
                                            .toList();

                            int warehouseQuantity = warehouseAllocations.stream()
                                    .mapToInt(PurchaseOrderAllocation::getAllocatedQuantity)
                                    .sum();

                            return new PurchaseOrderItemResponse(
                                    item.getId(),
                                    item.getProduct().getId(),
                                    item.getProduct().getName(),
                                    item.getProduct().getSku(),
                                    warehouseQuantity,
                                    null,
                                    null,
                                    allocations
                            );
                        })
                        .filter(Objects::nonNull)
                        .toList();

        User approvedBy = purchaseOrder.getApprovedBy();
        User rejectedBy = purchaseOrder.getRejectedBy();
        User issuedBy = purchaseOrder.getIssuedBy();

        return new PurchaseOrderResponse(
                purchaseOrder.getId(),
                purchaseOrder.getPoNumber(),
                purchaseOrder.getSupplier().getId(),
                purchaseOrder.getSupplier().getName(),
                purchaseOrder.getCreatedBy().getId(),
                purchaseOrder.getCreatedBy().getFirstName() + " "
                        + purchaseOrder.getCreatedBy().getLastName(),
                approvedBy != null ? approvedBy.getId() : null,
                approvedBy != null
                        ? approvedBy.getFirstName() + " " + approvedBy.getLastName()
                        : null,
                purchaseOrder.getApprovedAt(),
                rejectedBy != null ? rejectedBy.getId() : null,
                rejectedBy != null
                        ? rejectedBy.getFirstName() + " " + rejectedBy.getLastName()
                        : null,
                purchaseOrder.getRejectedAt(),
                issuedBy != null ? issuedBy.getId() : null,
                issuedBy != null
                        ? issuedBy.getFirstName() + " " + issuedBy.getLastName()
                        : null,
                purchaseOrder.getIssuedAt(),
                purchaseOrder.getStatus().name(),
                purchaseOrder.getCreatedAt(),
                purchaseOrder.getRejectionReason(),
                null,
                items
        );
    }

    private void validateActiveUser(User user) {

        if (user == null || !user.isActive()) {
            throw new IllegalArgumentException(
                    "User account is inactive"
            );
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException(
                    "User role is inactive"
            );
        }
    }

    private PurchaseOrderResponse mapToResponse(
            PurchaseOrder purchaseOrder
    ) {

        List<PurchaseOrderItemResponse> items =
                purchaseOrderItemRepository
                        .findByPurchaseOrderId(purchaseOrder.getId())
                        .stream()
                        .map(item -> {

                            List<PurchaseOrderAllocationResponse> allocations =
                                    purchaseOrderAllocationRepository
                                            .findByPurchaseOrderItemId(item.getId())
                                            .stream()
                                            .map(allocation ->
                                                    new PurchaseOrderAllocationResponse(
                                                            allocation.getId(),
                                                            allocation.getPurchaseRequisition().getId(),
                                                            allocation.getPurchaseRequisitionItem().getId(),
                                                            allocation.getWarehouse().getId(),
                                                            allocation.getWarehouse().getName(),
                                                            allocation.getAllocatedQuantity()
                                                    )
                                            )
                                            .toList();

                            BigDecimal totalAmount =
                                    item.getUnitBuyingPrice().multiply(
                                            BigDecimal.valueOf(
                                                    item.getOrderedQuantity()
                                            )
                                    );

                            return new PurchaseOrderItemResponse(
                                    item.getId(),
                                    item.getProduct().getId(),
                                    item.getProduct().getName(),
                                    item.getProduct().getSku(),
                                    item.getOrderedQuantity(),
                                    item.getUnitBuyingPrice(),
                                    totalAmount,
                                    allocations
                            );
                        })
                        .toList();

        BigDecimal totalAmount = items.stream()
                .map(PurchaseOrderItemResponse::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        User approvedBy = purchaseOrder.getApprovedBy();
        User rejectedBy = purchaseOrder.getRejectedBy();
        User issuedBy = purchaseOrder.getIssuedBy();

        return new PurchaseOrderResponse(
                purchaseOrder.getId(),
                purchaseOrder.getPoNumber(),
                purchaseOrder.getSupplier().getId(),
                purchaseOrder.getSupplier().getName(),
                purchaseOrder.getCreatedBy().getId(),
                purchaseOrder.getCreatedBy().getFirstName() + " " +
                        purchaseOrder.getCreatedBy().getLastName(),
                approvedBy != null ? approvedBy.getId() : null,
                approvedBy != null
                        ? approvedBy.getFirstName() + " " + approvedBy.getLastName()
                        : null,
                purchaseOrder.getApprovedAt(),
                rejectedBy != null ? rejectedBy.getId() : null,
                rejectedBy != null
                        ? rejectedBy.getFirstName() + " " + rejectedBy.getLastName()
                        : null,
                purchaseOrder.getRejectedAt(),
                issuedBy != null ? issuedBy.getId() : null,
                issuedBy != null
                        ? issuedBy.getFirstName() + " " + issuedBy.getLastName()
                        : null,
                purchaseOrder.getIssuedAt(),
                purchaseOrder.getStatus().name(),
                purchaseOrder.getCreatedAt(),
                purchaseOrder.getRejectionReason(),
                totalAmount,
                items
        );
    }
}
