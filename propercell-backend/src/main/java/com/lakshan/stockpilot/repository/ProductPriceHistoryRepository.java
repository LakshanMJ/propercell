
package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.ProductPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductPriceHistoryRepository
        extends JpaRepository<ProductPriceHistory, Long> {

    List<ProductPriceHistory> findByProductIdOrderByChangedAtDesc(Long productId);
}
