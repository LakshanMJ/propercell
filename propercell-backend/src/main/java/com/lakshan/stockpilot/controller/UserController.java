package com.lakshan.stockpilot.controller;
import com.lakshan.stockpilot.config.ApiRoutes;

import com.lakshan.stockpilot.service.UserService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.lakshan.stockpilot.dto.CreateUserRequest;
import com.lakshan.stockpilot.dto.user.UpdateUserRequest;
import com.lakshan.stockpilot.dto.user.UserResponse;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.multipart.MultipartFile;

import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.core.io.Resource;

import java.io.IOException;
import java.nio.file.Files;

import java.nio.file.Path;

@RestController
@RequestMapping(ApiRoutes.USERS)
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping
    public Page<UserResponse> getUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "id") String sortBy,
            @RequestParam(defaultValue = "asc") String direction,
            @RequestParam(required = false) String search
    ) {
        return userService.getUsers(page, size, sortBy, direction, search);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponse> createUser(
            @Valid @RequestPart("user") CreateUserRequest request,
            @RequestPart(value = "profileImage", required = false)
            MultipartFile profileImage) {
        UserResponse user = userService.createUser(request, profileImage);

        return ResponseEntity.status(HttpStatus.CREATED).body(user);
    }

    @GetMapping("/{id}")
    public UserResponse getUserById(@PathVariable Long id) {
        return userService.getUserById(id);
    }

    @PutMapping("/{id}")
        public UserResponse updateUser(
                @PathVariable Long id,
                @Valid @RequestPart("user") UpdateUserRequest request,
                @RequestPart(value = "profileImage", required = false)
                MultipartFile profileImage) {

            return userService.updateUser(id, request, profileImage);
        }

    @GetMapping("/{id}/profile-image")
    public ResponseEntity<Resource> getProfileImage(@PathVariable Long id) throws IOException {
        Path imagePath = userService.getProfileImagePath(id);

        Resource resource = new UrlResource(imagePath.toUri());

        String contentType = Files.probeContentType(imagePath);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(
                        contentType != null ? contentType : "application/octet-stream"
                ))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                .body(resource);
    }

    @PatchMapping("/{id}/status")
    public UserResponse updateUserStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return userService.updateUserStatus(id, active);
    }
}