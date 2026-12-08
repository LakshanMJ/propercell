
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.deliverynote.*;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.Year;
import java.time.ZoneId;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class DeliveryNoteService {

    private final DeliveryNoteRepository deliveryNoteRepository;
    private final DeliveryNoteItemRepository deliveryNoteItemRepository;
    private final GoodsReceivedNoteRepository goodsReceivedNoteRepository;
    private final GoodsReceivedNoteItemRepository goodsReceivedNoteItemRepository;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderAllocationRepository purchaseOrderAllocationRepository;
    private final CurrentUserService currentUserService;

    public DeliveryNoteService(
            DeliveryNoteRepository deliveryNoteRepository,
            DeliveryNoteItemRepository deliveryNoteItemRepository,
            GoodsReceivedNoteRepository goodsReceivedNoteRepository,
            GoodsReceivedNoteItemRepository goodsReceivedNoteItemRepository,
            PurchaseOrderRepository purchaseOrderRepository,
            PurchaseOrderAllocationRepository purchaseOrderAllocationRepository,
            CurrentUserService currentUserService
    ) {
        this.deliveryNoteRepository = deliveryNoteRepository;
        this.deliveryNoteItemRepository = deliveryNoteItemRepository;
        this.goodsReceivedNoteRepository = goodsReceivedNoteRepository;
        this.goodsReceivedNoteItemRepository = goodsReceivedNoteItemRepository;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.purchaseOrderAllocationRepository = purchaseOrderAllocationRepository;
        this.currentUserService = currentUserService;
    }


    @Transactional(readOnly = true)
    public List<DeliveryNoteResponse> getDeliveryNotes() {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        List<DeliveryNote> deliveryNotes;

        if ("ADMIN".equals(roleName)
                || "PURCHASING_MANAGER".equals(roleName)
                || "PURCHASING_OFFICER".equals(roleName)) {

            deliveryNotes =
                    deliveryNoteRepository.findAllByOrderByCreatedAtDesc();

        } else if ("BRANCH_MANAGER".equals(roleName)
                || "WAREHOUSE_STAFF".equals(roleName)) {

            if (currentUser.getWarehouse() == null) {
                throw new IllegalArgumentException(
                        "Your account is not assigned to a warehouse"
                );
            }

            deliveryNotes =
                    deliveryNoteRepository
                            .findByWarehouseIdOrderByCreatedAtDesc(
                                    currentUser.getWarehouse().getId()
                            );

        } else {
            throw new IllegalArgumentException(
                    "You do not have permission to view delivery notes"
            );
        }

        return deliveryNotes.stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DeliveryNoteResponse getDeliveryNoteById(Long id) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        DeliveryNote deliveryNote = deliveryNoteRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Delivery note not found")
                );

        String roleName = currentUser.getRole().getName();

        if ("ADMIN".equals(roleName)
                || "PURCHASING_MANAGER".equals(roleName)
                || "PURCHASING_OFFICER".equals(roleName)) {

            return mapToResponse(deliveryNote);
        }

        if ("BRANCH_MANAGER".equals(roleName)
                || "WAREHOUSE_STAFF".equals(roleName)) {

            if (currentUser.getWarehouse() == null
                    || !currentUser.getWarehouse().getId()
                    .equals(deliveryNote.getWarehouse().getId())) {
                throw new ResourceNotFoundException("Delivery note not found");
            }

            return mapToResponse(deliveryNote);
        }

        throw new IllegalArgumentException(
                "You do not have permission to view delivery notes"
        );
    }

    @Transactional(readOnly = true)
    public List<PendingDeliveryLineResponse> getPendingDeliveryLines(
            Long purchaseOrderId,
            Long warehouseId
    ) {
        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName)
                && !"BRANCH_MANAGER".equals(roleName)
                && !"WAREHOUSE_STAFF".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to view pending delivery lines"
            );
        }

        if (!"ADMIN".equals(roleName)) {
            if (currentUser.getWarehouse() == null
                    || !currentUser.getWarehouse().getId().equals(warehouseId)) {
                throw new IllegalArgumentException(
                        "You do not have permission to access this warehouse"
                );
            }
        }

        PurchaseOrder purchaseOrder = purchaseOrderRepository.findById(purchaseOrderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.APPROVED
                && purchaseOrder.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {
            throw new IllegalArgumentException(
                    "Pending delivery lines are only available for approved or partially received purchase orders"
            );
        }

        List<PurchaseOrderAllocation> allocations =
                purchaseOrderAllocationRepository
                        .findByPurchaseOrderItemPurchaseOrderId(purchaseOrderId);

        return allocations.stream()
                .filter(allocation ->
                        allocation.getWarehouse().getId().equals(warehouseId)
                )
                .map(allocation -> {
                    Long totalShipped =
                            deliveryNoteItemRepository
                                    .getTotalShippedQuantityByAllocationId(
                                            allocation.getId()
                                    );

                    Long totalRejected =
                            goodsReceivedNoteItemRepository
                                    .getTotalRejectedQuantityByAllocationId(
                                            allocation.getId()
                                    );

                    long shipped = totalShipped != null ? totalShipped : 0L;
                    long rejected = totalRejected != null ? totalRejected : 0L;

                    long pending =
                            allocation.getAllocatedQuantity() - shipped + rejected;

                    if (pending <= 0) {
                        return null;
                    }

                    Product product = allocation
                            .getPurchaseOrderItem()
                            .getProduct();

                    return new PendingDeliveryLineResponse(
                            allocation.getId(),
                            product.getId(),
                            product.getName(),
                            product.getSku(),
                            allocation.getWarehouse().getId(),
                            allocation.getWarehouse().getName(),
                            allocation.getAllocatedQuantity(),
                            shipped,
                            rejected,
                            pending
                    );
                })
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    @Transactional
    public DeliveryNoteResponse createDeliveryNote(
            CreateDeliveryNoteRequest request
    ) {

        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName)
                && !"BRANCH_MANAGER".equals(roleName)
                && !"WAREHOUSE_STAFF".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to create delivery notes"
            );
        }

        if (request == null
                || request.getPurchaseOrderId() == null
                || request.getItems() == null
                || request.getItems().isEmpty()) {
            throw new IllegalArgumentException(
                    "Purchase order and at least one delivery item are required"
            );
        }

        PurchaseOrder purchaseOrder = purchaseOrderRepository
                .findByIdForUpdate(request.getPurchaseOrderId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.APPROVED
                && purchaseOrder.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED) {
            throw new IllegalArgumentException(
                    "Delivery notes can only be created for approved or partially received purchase orders"
            );
        }

        Set<Long> allocationIds = new HashSet<>();

        Warehouse deliveryWarehouse = null;

        for (CreateDeliveryNoteItemRequest itemRequest : request.getItems()) {

            if (itemRequest == null
                    || itemRequest.getPurchaseOrderAllocationId() == null
                    || itemRequest.getShippedQuantity() == null
                    || itemRequest.getShippedQuantity() <= 0) {
                throw new IllegalArgumentException(
                        "Every delivery item must have a valid allocation and positive shipped quantity"
                );
            }

            Long allocationId = itemRequest.getPurchaseOrderAllocationId();

            if (!allocationIds.add(allocationId)) {
                throw new IllegalArgumentException(
                        "An allocation can only appear once in a delivery note"
                );
            }

            PurchaseOrderAllocation allocation =
                    purchaseOrderAllocationRepository.findById(allocationId)
                            .orElseThrow(() ->
                                    new ResourceNotFoundException(
                                            "Purchase order allocation not found: " + allocationId
                                    )
                            );

            if (!allocation.getPurchaseOrderItem()
                    .getPurchaseOrder().getId().equals(purchaseOrder.getId())) {
                throw new IllegalArgumentException(
                        "The selected allocation does not belong to this purchase order"
                );
            }

            Warehouse allocationWarehouse = allocation.getWarehouse();

            if (deliveryWarehouse == null) {
                deliveryWarehouse = allocationWarehouse;
            } else if (!deliveryWarehouse.getId().equals(allocationWarehouse.getId())) {
                throw new IllegalArgumentException(
                        "A delivery note can only contain items for one warehouse"
                );
            }

            validateWarehouseAccess(currentUser, allocationWarehouse);

            validatePreviousDeliveries(allocation, itemRequest.getShippedQuantity());
        }

        if (deliveryWarehouse == null) {
            throw new IllegalArgumentException(
                    "Unable to determine delivery warehouse"
            );
        }

        DeliveryNote deliveryNote = new DeliveryNote();

        deliveryNote.setPurchaseOrder(purchaseOrder);
        deliveryNote.setWarehouse(deliveryWarehouse);
        deliveryNote.setSupplierDeliveryNoteNumber(
                request.getSupplierDeliveryNoteNumber()
        );
        deliveryNote.setDeliveryDate(
                request.getDeliveryDate() != null
                        ? request.getDeliveryDate()
                        : java.time.LocalDate.now(ZoneId.of("Asia/Colombo"))
        );
        deliveryNote.setRecordedBy(currentUser);
        deliveryNote.setCreatedAt(LocalDateTime.now());
        deliveryNote.setNotes(request.getNotes());

        deliveryNote.setDeliveryNoteNumber(
                "TEMP-" + UUID.randomUUID()
        );
        DeliveryNote savedDeliveryNote =
                deliveryNoteRepository.save(deliveryNote);

        int currentYear = Year.now(
                ZoneId.of("Asia/Colombo")
        ).getValue();

        savedDeliveryNote.setDeliveryNoteNumber(
                String.format(
                        "DN-%d-%05d",
                        currentYear,
                        savedDeliveryNote.getId()
                )
        );

        deliveryNoteRepository.save(savedDeliveryNote);

        for (CreateDeliveryNoteItemRequest itemRequest : request.getItems()) {

            PurchaseOrderAllocation allocation =
                    purchaseOrderAllocationRepository.findById(
                            itemRequest.getPurchaseOrderAllocationId()
                    ).orElseThrow(() ->
                            new ResourceNotFoundException(
                                    "Purchase order allocation not found"
                            )
                    );

            DeliveryNoteItem deliveryNoteItem = new DeliveryNoteItem();

            deliveryNoteItem.setDeliveryNote(savedDeliveryNote);
            deliveryNoteItem.setPurchaseOrderAllocation(allocation);
            deliveryNoteItem.setShippedQuantity(
                    itemRequest.getShippedQuantity()
            );

            deliveryNoteItemRepository.save(deliveryNoteItem);
        }

        return mapToResponse(savedDeliveryNote);
    }

    private void validatePreviousDeliveries(
            PurchaseOrderAllocation allocation,
            Integer newShippedQuantity
    ) {
        Long totalShipped =
                deliveryNoteItemRepository
                        .getTotalShippedQuantityByAllocationId(
                                allocation.getId()
                        );

        Long totalRejected =
                goodsReceivedNoteItemRepository
                        .getTotalRejectedQuantityByAllocationId(
                                allocation.getId()
                        );

        long shipped = totalShipped != null ? totalShipped : 0L;
        long rejected = totalRejected != null ? totalRejected : 0L;

        long remainingQuantity =
                allocation.getAllocatedQuantity() - shipped + rejected;

        if (newShippedQuantity > remainingQuantity) {
            throw new IllegalArgumentException(
                    "Shipped quantity exceeds the remaining quantity for allocation ID: "
                            + allocation.getId()
                            + ". Remaining quantity: " + remainingQuantity
            );
        }
    }

    private void validateWarehouseAccess(
            User user,
            Warehouse warehouse
    ) {

        String roleName = user.getRole().getName();

        if ("ADMIN".equals(roleName)) {
            return;
        }

        if (user.getWarehouse() == null) {
            throw new IllegalArgumentException(
                    "Your account is not assigned to a warehouse"
            );
        }

        if (!user.getWarehouse().getId().equals(warehouse.getId())) {
            throw new IllegalArgumentException(
                    "You do not have permission to create delivery notes for this warehouse"
            );
        }
    }

    private void validateActiveUser(User user) {

        if (user == null || !user.isActive()) {
            throw new IllegalArgumentException("User account is inactive");
        }

        if (user.getRole() == null || !user.getRole().isActive()) {
            throw new IllegalArgumentException("User role is inactive");
        }
    }

    private DeliveryNoteResponse mapToResponse(DeliveryNote deliveryNote) {

        List<DeliveryNoteItemResponse> items =
                deliveryNoteItemRepository
                        .findByDeliveryNoteId(deliveryNote.getId())
                        .stream()
                        .map(item -> {
                            PurchaseOrderAllocation allocation =
                                    item.getPurchaseOrderAllocation();

                            Product product = allocation
                                    .getPurchaseOrderItem().getProduct();

                            return new DeliveryNoteItemResponse(
                                    item.getId(),
                                    allocation.getId(),
                                    product.getId(),
                                    product.getName(),
                                    product.getSku(),
                                    item.getShippedQuantity()
                            );
                        })
                        .toList();

        User recordedBy = deliveryNote.getRecordedBy();

        return new DeliveryNoteResponse(
                deliveryNote.getId(),
                deliveryNote.getDeliveryNoteNumber(),
                deliveryNote.getPurchaseOrder().getId(),
                deliveryNote.getPurchaseOrder().getPoNumber(),
                deliveryNote.getWarehouse().getId(),
                deliveryNote.getWarehouse().getName(),
                deliveryNote.getSupplierDeliveryNoteNumber(),
                deliveryNote.getDeliveryDate(),
                recordedBy.getId(),
                recordedBy.getFirstName() + " " + recordedBy.getLastName(),
                deliveryNote.getCreatedAt(),
                deliveryNote.getNotes(),
                items
        );
    }
}
