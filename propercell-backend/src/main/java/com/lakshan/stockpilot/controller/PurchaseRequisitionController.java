
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.purchaserequisition.CreatePurchaseRequisitionRequest;
import com.lakshan.stockpilot.dto.purchaserequisition.PurchaseRequisitionResponse;
import com.lakshan.stockpilot.service.PurchaseRequisitionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.lakshan.stockpilot.entity.PurchaseRequisitionStatus;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import com.lakshan.stockpilot.dto.purchaserequisition.RejectPurchaseRequisitionRequest;

@RestController
@RequestMapping(ApiRoutes.PURCHASE_REQUISITIONS)
public class PurchaseRequisitionController {

    private final PurchaseRequisitionService purchaseRequisitionService;

    public PurchaseRequisitionController(
            PurchaseRequisitionService purchaseRequisitionService) {
        this.purchaseRequisitionService = purchaseRequisitionService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PurchaseRequisitionResponse createPurchaseRequisition(
            @Valid @RequestBody CreatePurchaseRequisitionRequest request) {

        return purchaseRequisitionService.createPurchaseRequisition(request);
    }

    @GetMapping
    public ResponseEntity<Page<PurchaseRequisitionResponse>> getPurchaseRequisitions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(defaultValue = "DESC") String direction,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long warehouseId,
            @RequestParam(required = false) PurchaseRequisitionStatus status
    ) {
        Page<PurchaseRequisitionResponse> requisitions =
                purchaseRequisitionService.getPurchaseRequisitions(
                        page,
                        size,
                        sortBy,
                        direction,
                        search,
                        warehouseId,
                        status
                );

        return ResponseEntity.ok(requisitions);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseRequisitionResponse> getPurchaseRequisitionById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseRequisitionService.getPurchaseRequisitionById(id)
        );
    }

    @PutMapping("/{id}/approve")
    public ResponseEntity<PurchaseRequisitionResponse> approvePurchaseRequisition(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                purchaseRequisitionService.approvePurchaseRequisition(id)
        );
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<PurchaseRequisitionResponse> rejectPurchaseRequisition(
            @PathVariable Long id,
            @Valid @RequestBody RejectPurchaseRequisitionRequest request) {

        return ResponseEntity.ok(
                purchaseRequisitionService.rejectPurchaseRequisition(
                        id,
                        request.getReason()
                )
        );
    }
}
