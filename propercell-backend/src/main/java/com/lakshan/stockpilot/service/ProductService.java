
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.product.CreateProductRequest;
import com.lakshan.stockpilot.dto.product.UpdateProductRequest;
import com.lakshan.stockpilot.dto.product.UpdateProductSellingPriceRequest;
import com.lakshan.stockpilot.entity.Category;
import com.lakshan.stockpilot.entity.Product;
import com.lakshan.stockpilot.entity.ProductPriceHistory;
import com.lakshan.stockpilot.entity.StockBatch;
import com.lakshan.stockpilot.entity.User;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.CategoryRepository;
import com.lakshan.stockpilot.repository.ProductPriceHistoryRepository;
import com.lakshan.stockpilot.repository.ProductRepository;
import com.lakshan.stockpilot.repository.StockBatchRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final StockBatchRepository stockBatchRepository;
    private final ProductPriceHistoryRepository productPriceHistoryRepository;
    private final CurrentUserService currentUserService;

    public ProductService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            StockBatchRepository stockBatchRepository,
            ProductPriceHistoryRepository productPriceHistoryRepository,
            CurrentUserService currentUserService
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.stockBatchRepository = stockBatchRepository;
        this.productPriceHistoryRepository = productPriceHistoryRepository;
        this.currentUserService = currentUserService;
    }

    public Page<Product> getProducts(
            int page,
            int size,
            String sortBy,
            String direction,
            String search
    ) {
        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100");
        }

        if (!List.of(
                "id",
                "name",
                "sku",
                "brand",
                "model",
                "unit"
        ).contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        if (search == null || search.isBlank()) {
            return productRepository.findAll(pageable);
        }

        return productRepository
                .findByNameContainingIgnoreCaseOrSkuContainingIgnoreCaseOrBrandContainingIgnoreCaseOrModelContainingIgnoreCase(
                        search, search, search, search, pageable
                );
    }

    public Page<Product> getActiveProducts(
            int page,
            int size,
            String search
    ) {
        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException(
                    "Page size must be between 1 and 100"
            );
        }

        Pageable pageable = PageRequest.of(
                page,
                size,
                Sort.by("name").ascending()
        );

        if (search == null || search.isBlank()) {
            return productRepository.findByActiveTrue(pageable);
        }

        String normalizedSearch = search.trim();

        return productRepository
                .findByActiveTrueAndNameContainingIgnoreCaseOrActiveTrueAndSkuContainingIgnoreCaseOrActiveTrueAndBrandContainingIgnoreCaseOrActiveTrueAndModelContainingIgnoreCase(
                        normalizedSearch,
                        normalizedSearch,
                        normalizedSearch,
                        normalizedSearch,
                        pageable
                );
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
    }

    public Product createProduct(CreateProductRequest request) {

        if (productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("SKU already exists");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        Product product = new Product();
        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setBrand(request.getBrand());
        product.setModel(request.getModel());
        product.setDescription(request.getDescription());
        product.setUnit(request.getUnit());
        product.setCategory(category);

        try {
            return productRepository.save(product);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("SKU already exists", e);
        }
    }

    public Product updateProduct(Long id, UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        if (productRepository.existsBySkuAndIdNot(request.getSku(), id)) {
            throw new DuplicateResourceException("SKU already exists");
        }

        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        product.setName(request.getName());
        product.setSku(request.getSku());
        product.setBrand(request.getBrand());
        product.setModel(request.getModel());
        product.setDescription(request.getDescription());
        product.setUnit(request.getUnit());
        product.setCategory(category);

        try {
            return productRepository.save(product);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("SKU already exists", e);
        }
    }

    @Transactional
    public Product updateSellingPrice(
            Long id,
            UpdateProductSellingPriceRequest request
    ) {
        User currentUser = currentUserService.getCurrentUser();
        validateActiveUser(currentUser);

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName)
                && !"PURCHASING_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "Only admins and purchasing managers can update selling prices"
            );
        }

        if (request == null || request.getSellingPrice() == null
                || request.getSellingPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Selling price must be greater than zero"
            );
        }

        // Lock the product to prevent concurrent price updates.
        Product product = productRepository.findByIdForUpdate(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found")
                );

        BigDecimal previousPrice = product.getCurrentSellingPrice();
        BigDecimal newPrice = request.getSellingPrice();

        if (previousPrice != null && previousPrice.compareTo(newPrice) == 0) {
            throw new IllegalArgumentException(
                    "The product already has this selling price"
            );
        }

        // Lock all batches with remaining stock across every warehouse.
        List<StockBatch> availableBatches =
                stockBatchRepository.findAllAvailableBatchesForProductUpdate(id);

        product.setCurrentSellingPrice(newPrice);
        productRepository.save(product);

        for (StockBatch batch : availableBatches) {
            batch.setSellingPrice(newPrice);
        }

        stockBatchRepository.saveAll(availableBatches);

        // Record the price change for auditing.
        ProductPriceHistory history = new ProductPriceHistory();
        history.setProduct(product);
        history.setPreviousSellingPrice(previousPrice);
        history.setNewSellingPrice(newPrice);
        history.setChangedBy(currentUser);
        history.setChangedAt(
                LocalDateTime.now(ZoneId.of("Asia/Colombo"))
        );

        productPriceHistoryRepository.save(history);

        return product;
    }

    public Product deactivateProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        product.setActive(false);
        return productRepository.save(product);
    }

    public Product activateProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Product not found"));

        product.setActive(true);
        return productRepository.save(product);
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
}
