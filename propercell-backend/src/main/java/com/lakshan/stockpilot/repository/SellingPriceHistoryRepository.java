package com.lakshan.stockpilot.repository;

import com.lakshan.stockpilot.entity.SellingPriceHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SellingPriceHistoryRepository
        extends JpaRepository<SellingPriceHistory, Long> {
}