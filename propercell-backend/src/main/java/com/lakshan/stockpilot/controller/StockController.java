
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.entity.Stock;
import com.lakshan.stockpilot.service.StockService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping(ApiRoutes.STOCK)
public class StockController {

    private final StockService stockService;

    public StockController(StockService stockService) {
        this.stockService = stockService;
    }

    @GetMapping
    public List<Stock> getStocks() {
        return stockService.getStocks();
    }

    @GetMapping("/{id}")
    public Stock getStockById(@PathVariable Long id) {
        return stockService.getStockById(id);
    }
}
