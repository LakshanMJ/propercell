package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.product.SellingPriceResponse;
import com.lakshan.stockpilot.dto.product.UpdateSellingPriceRequest;
import com.lakshan.stockpilot.service.SellingPriceService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping(ApiRoutes.PRODUCTS)
public class SellingPriceController {

    private final SellingPriceService sellingPriceService;

    public SellingPriceController(SellingPriceService sellingPriceService) {
        this.sellingPriceService = sellingPriceService;
    }

    @PutMapping("/{productId}/selling-price")
    public SellingPriceResponse updateSellingPrice(
            @PathVariable Long productId,
            @Valid @RequestBody UpdateSellingPriceRequest request
    ) {
        return sellingPriceService.updateSellingPrice(productId, request);
    }
}