package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.purchaseorder.PurchaseOrderResponse;
import com.lakshan.stockpilot.entity.PurchaseOrderStatus;
import com.lakshan.stockpilot.entity.Supplier;
import com.lakshan.stockpilot.entity.User;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

import com.lakshan.stockpilot.entity.PurchaseOrder;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.PurchaseOrderRepository;
import com.lakshan.stockpilot.service.CurrentUserService;
import java.nio.file.Files;

@Service
public class PurchaseOrderPdfService {

    private final TemplateEngine templateEngine;
    private final FileStorageService fileStorageService;
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final CurrentUserService currentUserService;

    public PurchaseOrderPdfService(
            TemplateEngine templateEngine,
            FileStorageService fileStorageService,
            PurchaseOrderRepository purchaseOrderRepository,
            CurrentUserService currentUserService
    ) {
        this.templateEngine = templateEngine;
        this.fileStorageService = fileStorageService;
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.currentUserService = currentUserService;
    }

    public String generateAndStore(
            PurchaseOrderResponse purchaseOrder,
            Supplier supplier
    ) {
        Context context = new Context(Locale.US);

        context.setVariable("po", purchaseOrder);
        context.setVariable("supplier", supplier);

        context.setVariable(
                "poDate",
                purchaseOrder.getCreatedAt().format(
                        DateTimeFormatter.ofPattern("dd MMM yyyy")
                )
        );

        context.setVariable(
                "approvalDate",
                purchaseOrder.getApprovedAt().format(
                        DateTimeFormatter.ofPattern("dd MMM yyyy")
                )
        );

        context.setVariable(
                "logoPath",
                getClass()
                        .getResource("/static/images/logo_black.png")
                        .toExternalForm()
        );

        String html = templateEngine.process("purchase-order", context);

        try (ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {

            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            return fileStorageService.storePurchaseOrderPdf(
                    purchaseOrder.getId(),
                    outputStream.toByteArray()
            );

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Failed to generate Purchase Order PDF",
                    exception
            );
        }
    }

    public byte[] getPurchaseOrderPdf(Long purchaseOrderId) {

        User currentUser = currentUserService.getCurrentUser();

        String roleName = currentUser.getRole().getName();

        if (!"ADMIN".equals(roleName) &&
                !"PURCHASING_MANAGER".equals(roleName)) {
            throw new IllegalArgumentException(
                    "You do not have permission to download Purchase Order PDFs"
            );
        }

        PurchaseOrder purchaseOrder = purchaseOrderRepository.findById(purchaseOrderId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Purchase order not found")
                );

        if (purchaseOrder.getStatus() != PurchaseOrderStatus.APPROVED &&
                purchaseOrder.getStatus() != PurchaseOrderStatus.PARTIALLY_RECEIVED &&
                purchaseOrder.getStatus() != PurchaseOrderStatus.FULLY_RECEIVED) {
            throw new IllegalArgumentException(
                    "PDF is available only for approved purchase orders"
            );
        }

        if (purchaseOrder.getPdfFileName() == null) {
            throw new ResourceNotFoundException("Purchase Order PDF not found");
        }

        try {
            return Files.readAllBytes(
                    fileStorageService.getPurchaseOrderPdfPath(
                            purchaseOrder.getPdfFileName()
                    )
            );
        } catch (Exception e) {
            throw new IllegalStateException("Could not read Purchase Order PDF", e);
        }
    }
}