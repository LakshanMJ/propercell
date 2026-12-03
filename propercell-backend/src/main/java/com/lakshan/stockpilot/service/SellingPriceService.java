
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.product.SellingPriceResponse;
import com.lakshan.stockpilot.dto.product.UpdateSellingPriceRequest;
import com.lakshan.stockpilot.entity.*;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.ProductRepository;
import com.lakshan.stockpilot.repository.StockBatchRepository;
import com.lakshan.stockpilot.repository.SellingPriceHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class SellingPriceService {

    private final ProductRepository productRepository;
    private final StockBatchRepository stockBatchRepository;
    private final SellingPriceHistoryRepository historyRepository;
    private final CurrentUserService currentUserService;

    public SellingPriceService(
            ProductRepository productRepository,
            StockBatchRepository stockBatchRepository,
            SellingPriceHistoryRepository historyRepository,
            CurrentUserService currentUserService
    ) {
        this.productRepository = productRepository;
        this.stockBatchRepository = stockBatchRepository;
        this.historyRepository = historyRepository;
        this.currentUserService = currentUserService;
    }

    @Transactional
    public SellingPriceResponse updateSellingPrice(
            Long productId,
            UpdateSellingPriceRequest request
    ) {
        User currentUser = currentUserService.getCurrentUser();

        if (!currentUser.isActive()
                || currentUser.getRole() == null
                || !currentUser.getRole().isActive()) {
            throw new IllegalStateException(
                    "User is not authorised to change selling prices");
        }

        String role = currentUser.getRole().getName();

        if (!"ADMIN".equals(role)
                && !"PURCHASING_MANAGER".equals(role)) {
            throw new IllegalStateException(
                    "You do not have permission to change selling prices");
        }

        Product product = productRepository.findByIdForUpdate(productId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        BigDecimal newSellingPrice = request.getSellingPrice();

        if (newSellingPrice == null || newSellingPrice.signum() <= 0) {
            throw new IllegalArgumentException(
                    "Selling price must be greater than zero");
        }

        BigDecimal previousPrice = product.getCurrentSellingPrice();

        // Do nothing if the price has not changed.
        if (newSellingPrice.compareTo(previousPrice == null
                ? BigDecimal.ZERO : previousPrice) == 0) {
            return new SellingPriceResponse(
                    product.getId(),
                    product.getName(),
                    product.getSku(),
                    product.getCurrentSellingPrice()
            );
        }

        // Update the central product selling price.
        product.setCurrentSellingPrice(newSellingPrice);

        // Lock and update all batches with remaining stock.
        List<StockBatch> availableBatches =
                stockBatchRepository
                        .findAllAvailableBatchesForProductUpdate(productId);

        for (StockBatch batch : availableBatches) {
            batch.setSellingPrice(newSellingPrice);
        }

        productRepository.save(product);
        stockBatchRepository.saveAll(availableBatches);

        // Record the price change.
        SellingPriceHistory history = new SellingPriceHistory();
        history.setProduct(product);
        history.setPreviousPrice(previousPrice);
        history.setNewPrice(newSellingPrice);
        history.setChangedBy(currentUser);
        history.setChangedAt(LocalDateTime.now());

        historyRepository.save(history);

        return new SellingPriceResponse(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getCurrentSellingPrice()
        );
    }
}
