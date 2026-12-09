
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.sale.SaleResponse;
import com.lakshan.stockpilot.entity.Warehouse;
import com.lakshan.stockpilot.repository.WarehouseRepository;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Service
public class InvoicePdfService {

    private final SaleService saleService;
    private final TemplateEngine templateEngine;
    private final WarehouseRepository warehouseRepository;

    public InvoicePdfService(
            SaleService saleService,
            TemplateEngine templateEngine,
            WarehouseRepository warehouseRepository
    ) {
        this.saleService = saleService;
        this.templateEngine = templateEngine;
        this.warehouseRepository = warehouseRepository;
    }

    public byte[] generateInvoice(Long saleId) {

        // Retrieve sale through existing role and warehouse checks.
        SaleResponse sale = saleService.getSaleById(saleId);

        // Retrieve the relevant warehouse.
        Warehouse warehouse = warehouseRepository.findById(sale.getWarehouseId())
                .orElseThrow(() -> new RuntimeException(
                        "Warehouse not found: " + sale.getWarehouseId()
                ));

        // Prepare template data.
        Context context = new Context(Locale.US);

        context.setVariable("sale", sale);

        context.setVariable(
                "invoiceDate",
                sale.getSaleDate().format(
                        DateTimeFormatter.ofPattern("dd MMM yyyy")
                )
        );

        context.setVariable(
                "logoPath",
                getClass()
                        .getResource("/static/images/logo_black.png")
                        .toExternalForm()
        );

        // Branch-specific business details.
        context.setVariable(
                "businessName",
                "ProperCell - " + warehouse.getName()
        );
        context.setVariable("businessAddress", warehouse.getLocation());

        // Temporary company-wide contact details.
        context.setVariable("businessPhone", "+94 11 234 5678");
        context.setVariable("businessEmail", "info@stockpilot.com");

        // Render HTML template.
        String html = templateEngine.process("invoice", context);

        // Convert HTML into PDF.
        try (ByteArrayOutputStream outputStream =
                     new ByteArrayOutputStream()) {

            PdfRendererBuilder builder = new PdfRendererBuilder();

            builder.useFastMode();
            builder.withHtmlContent(html, null);
            builder.toStream(outputStream);
            builder.run();

            return outputStream.toByteArray();

        } catch (Exception exception) {
            throw new IllegalStateException(
                    "Failed to generate invoice PDF",
                    exception
            );
        }
    }
}
