package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.product.UpdateProductRequest;
import com.lakshan.stockpilot.entity.Product;
import com.lakshan.stockpilot.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.lakshan.stockpilot.dto.product.CreateProductRequest;
import com.lakshan.stockpilot.dto.product.UpdateProductSellingPriceRequest;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.PRODUCTS)
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public Page<Product> getProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String search

    ) {
        return productService.getProducts(page, size, sortBy, direction, search);
    }

    @GetMapping("/{id}")
    public Product getProductById(@PathVariable Long id) {return productService.getProductById(id);}

    @GetMapping("/active")
    public Page<Product> getActiveProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search
    ) {
        return productService.getActiveProducts(page, size, search);
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@Valid @RequestBody CreateProductRequest request) {
        Product product = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(product);
    }

    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductRequest request){
        return productService.updateProduct(id,request);
    }

    @PatchMapping("/{id}/deactivate")
    public Product deactivateProduct(@PathVariable Long id) {
        return productService.deactivateProduct(id);
    }

    @PatchMapping("/{id}/activate")
    public Product activateProduct(@PathVariable Long id) {
        return productService.activateProduct(id);
    }

    @PatchMapping("/{id}/selling-price")
    public Product updateSellingPrice(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductSellingPriceRequest request
    ) {
        return productService.updateSellingPrice(id, request);
    }
}