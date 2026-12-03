package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.config.ApiRoutes;
import com.lakshan.stockpilot.dto.grn.CreateGoodsReceivedNoteRequest;
import com.lakshan.stockpilot.dto.grn.GoodsReceivedNoteResponse;
import com.lakshan.stockpilot.service.GoodsReceivedNoteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping(ApiRoutes.GOODS_RECEIVED_NOTES)
public class GoodsReceivedNoteController {

    private final GoodsReceivedNoteService goodsReceivedNoteService;

    public GoodsReceivedNoteController(
            GoodsReceivedNoteService goodsReceivedNoteService
    ) {
        this.goodsReceivedNoteService = goodsReceivedNoteService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GoodsReceivedNoteResponse createGoodsReceivedNote(
            @Valid @RequestBody CreateGoodsReceivedNoteRequest request
    ) {
        return goodsReceivedNoteService.createGoodsReceivedNote(request);
    }

    @GetMapping
    public List<GoodsReceivedNoteResponse> getGoodsReceivedNotes() {
        return goodsReceivedNoteService.getGoodsReceivedNotes();
    }

    @GetMapping("/{id}")
    public GoodsReceivedNoteResponse getGoodsReceivedNoteById(
            @PathVariable Long id
    ) {
        return goodsReceivedNoteService.getGoodsReceivedNoteById(id);
    }
}