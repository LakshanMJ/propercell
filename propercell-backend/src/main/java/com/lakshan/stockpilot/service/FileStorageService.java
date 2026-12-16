
package com.lakshan.stockpilot.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

@Service
public class FileStorageService {

    private static final Set<String> ALLOWED_TYPES = Set.of(
            "image/jpeg",
            "image/png",
            "image/webp"
    );

    private static final long MAX_REPAIR_PHOTO_SIZE = 10 * 1024 * 1024;

    private final Path uploadDirectory;

    public FileStorageService(
            @Value("${app.upload.dir:uploads}") String uploadDir) {

        this.uploadDirectory = Paths.get(uploadDir)
                .toAbsolutePath()
                .normalize();

        try {
            Files.createDirectories(uploadDirectory);
        } catch (IOException e) {
            throw new RuntimeException("Could not create upload directory", e);
        }
    }

    // =========================
    // PROFILE IMAGES
    // =========================

    public String storeProfileImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            return null;
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed"
            );
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            throw new IllegalArgumentException(
                    "Profile image cannot exceed 5 MB"
            );
        }

        String extension = getImageExtension(file.getContentType());

        String filename = UUID.randomUUID() + extension;
        Path destination = uploadDirectory.resolve(filename).normalize();

        if (!destination.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try {
            file.transferTo(destination);
            return filename;
        } catch (IOException e) {
            throw new RuntimeException("Could not store profile image", e);
        }
    }

    public void deleteProfileImage(String filename) {

        if (!StringUtils.hasText(filename)) {
            return;
        }

        try {
            Path file = uploadDirectory.resolve(filename).normalize();

            if (file.startsWith(uploadDirectory)) {
                Files.deleteIfExists(file);
            }
        } catch (IOException e) {
            throw new RuntimeException("Could not delete profile image", e);
        }
    }

    public Path getProfileImagePath(String filename) {

        if (!StringUtils.hasText(filename)) {
            throw new IllegalArgumentException("Profile image not found");
        }

        Path file = uploadDirectory.resolve(filename).normalize();

        if (!file.startsWith(uploadDirectory) || !Files.exists(file)) {
            throw new IllegalArgumentException("Profile image not found");
        }

        return file;
    }

    // =========================
    // PURCHASE ORDER PDFs
    // =========================

    public String storePurchaseOrderPdf(Long purchaseOrderId, byte[] pdfBytes) {

        if (pdfBytes == null || pdfBytes.length == 0) {
            throw new IllegalArgumentException("Purchase Order PDF cannot be empty");
        }

        Path directory = uploadDirectory.resolve("purchase-orders").normalize();

        if (!directory.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try {
            Files.createDirectories(directory);

            String filename = "PO-" + purchaseOrderId + ".pdf";
            Path destination = directory.resolve(filename).normalize();

            if (!destination.startsWith(directory)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Files.write(destination, pdfBytes);

            return filename;

        } catch (IOException e) {
            throw new RuntimeException("Could not store Purchase Order PDF", e);
        }
    }

    public Path getPurchaseOrderPdfPath(String filename) {

        if (!StringUtils.hasText(filename)) {
            throw new IllegalArgumentException("Purchase Order PDF not found");
        }

        Path directory = uploadDirectory.resolve("purchase-orders").normalize();
        Path file = directory.resolve(filename).normalize();

        if (!file.startsWith(directory) || !Files.exists(file)) {
            throw new IllegalArgumentException("Purchase Order PDF not found");
        }

        return file;
    }

    // =========================
    // REPAIR JOB PHOTOS
    // =========================

    public String storeRepairJobPhoto(Long repairJobId, MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Repair photo cannot be empty");
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed"
            );
        }

        if (file.getSize() > MAX_REPAIR_PHOTO_SIZE) {
            throw new IllegalArgumentException(
                    "Repair photo cannot exceed 10 MB"
            );
        }

        String extension = getImageExtension(file.getContentType());

        Path directory = uploadDirectory
                .resolve("repair-jobs")
                .resolve(String.valueOf(repairJobId))
                .resolve("photos")
                .normalize();

        if (!directory.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try {
            Files.createDirectories(directory);

            String filename = UUID.randomUUID() + extension;
            Path destination = directory.resolve(filename).normalize();

            if (!destination.startsWith(directory)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            file.transferTo(destination);

            return uploadDirectory.relativize(destination)
                    .toString()
                    .replace("\\", "/");

        } catch (IOException e) {
            throw new RuntimeException("Could not store repair photo", e);
        }
    }

    public Path getRepairJobPhotoPath(String filePath) {
        return getRepairJobFilePath(filePath, "Repair photo not found");
    }

    // =========================
    // REPAIR JOB NOTE PDFs
    // =========================

    public String storeRepairJobNotePdf(Long repairJobId, byte[] pdfBytes) {

        if (pdfBytes == null || pdfBytes.length == 0) {
            throw new IllegalArgumentException(
                    "Repair Job Note PDF cannot be empty"
            );
        }

        Path directory = uploadDirectory
                .resolve("repair-jobs")
                .resolve(String.valueOf(repairJobId))
                .resolve("documents")
                .normalize();

        if (!directory.startsWith(uploadDirectory)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        try {
            Files.createDirectories(directory);

            String filename = "repair-job-note.pdf";
            Path destination = directory.resolve(filename).normalize();

            if (!destination.startsWith(directory)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Files.write(destination, pdfBytes);

            return uploadDirectory.relativize(destination)
                    .toString()
                    .replace("\\", "/");

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not store Repair Job Note PDF", e
            );
        }
    }

    public Path getRepairJobNotePdfPath(String filePath) {
        return getRepairJobFilePath(filePath, "Repair Job Note PDF not found");
    }

    // =========================
    // PRIVATE HELPERS
    // =========================

    private String getImageExtension(String contentType) {

        return switch (contentType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            default -> throw new IllegalArgumentException(
                    "Unsupported image type"
            );
        };
    }

    private Path getRepairJobFilePath(String filePath, String errorMessage) {

        if (!StringUtils.hasText(filePath)) {
            throw new IllegalArgumentException(errorMessage);
        }

        Path file = uploadDirectory.resolve(filePath).normalize();

        if (!file.startsWith(uploadDirectory) || !Files.isRegularFile(file)) {
            throw new IllegalArgumentException(errorMessage);
        }

        return file;
    }
}
