package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.deliverynote.CreateDeliveryNoteRequest;
import com.lakshan.stockpilot.dto.deliverynote.DeliveryNoteResponse;
import com.lakshan.stockpilot.dto.deliverynote.PendingDeliveryLineResponse;
import com.lakshan.stockpilot.service.DeliveryNoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.DELIVERY_NOTES)
public class DeliveryNoteController {

    private final DeliveryNoteService deliveryNoteService;

    public DeliveryNoteController(DeliveryNoteService deliveryNoteService) {
        this.deliveryNoteService = deliveryNoteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public DeliveryNoteResponse createDeliveryNote(
            @Valid @RequestBody CreateDeliveryNoteRequest request
    ) {
        return deliveryNoteService.createDeliveryNote(request);
    }

    @GetMapping
    public List<DeliveryNoteResponse> getDeliveryNotes() {
        return deliveryNoteService.getDeliveryNotes();
    }

    @GetMapping("/{id}")
    public DeliveryNoteResponse getDeliveryNoteById(
            @PathVariable Long id
    ) {
        return deliveryNoteService.getDeliveryNoteById(id);
    }

    @GetMapping("/pending/{purchaseOrderId}/{warehouseId}")
    public List<PendingDeliveryLineResponse> getPendingDeliveryLines(
            @PathVariable Long purchaseOrderId,
            @PathVariable Long warehouseId
    ) {
        return deliveryNoteService.getPendingDeliveryLines(
                purchaseOrderId,
                warehouseId
        );
    }
}