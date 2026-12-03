
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.sale.SaleResponse;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import java.time.format.DateTimeFormatter;

import java.io.ByteArrayOutputStream;
import java.util.Locale;

@Service
public class InvoicePdfService {

    private final SaleService saleService;
    private final TemplateEngine templateEngine;

    public InvoicePdfService(
            SaleService saleService,
            TemplateEngine templateEngine
    ) {
        this.saleService = saleService;
        this.templateEngine = templateEngine;
    }

    public byte[] generateInvoice(Long saleId) {

        // Retrieve sale through existing role and warehouse checks.
        SaleResponse sale = saleService.getSaleById(saleId);

        // Prepare template data.
        Context context = new Context(Locale.US);
        context.setVariable("sale", sale);
        context.setVariable(
                "invoiceDate",
                sale.getSaleDate().format(
                        DateTimeFormatter.ofPattern("dd MMM yyyy")
                )
        );

        // Temporary business profile details.
        context.setVariable("businessName", "StockPilot Stores");
        context.setVariable(
                "businessAddress",
                "123 Main Street, Colombo, Sri Lanka"
        );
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
