
package com.lakshan.stockpilot.service;

import com.lakshan.stockpilot.dto.CreateUserRequest;
import com.lakshan.stockpilot.dto.user.UpdateUserRequest;
import com.lakshan.stockpilot.dto.user.UserResponse;
import com.lakshan.stockpilot.entity.Role;
import com.lakshan.stockpilot.entity.User;
import com.lakshan.stockpilot.entity.Warehouse;
import com.lakshan.stockpilot.exception.DuplicateResourceException;
import com.lakshan.stockpilot.exception.ResourceNotFoundException;
import com.lakshan.stockpilot.repository.RoleRepository;
import com.lakshan.stockpilot.repository.UserRepository;
import com.lakshan.stockpilot.repository.WarehouseRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.nio.file.Path;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final WarehouseRepository warehouseRepository;
    private final PasswordEncoder passwordEncoder;
    private final FileStorageService fileStorageService;

    public UserService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            WarehouseRepository warehouseRepository,
            PasswordEncoder passwordEncoder,
            FileStorageService fileStorageService) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.warehouseRepository = warehouseRepository;
        this.passwordEncoder = passwordEncoder;
        this.fileStorageService = fileStorageService;
    }

    public Page<UserResponse> getUsers(
            int page, int size, String sortBy, String direction, String search) {

        if (page < 0) {
            throw new IllegalArgumentException("Page number cannot be negative");
        }

        if (size < 1 || size > 100) {
            throw new IllegalArgumentException("Page size must be between 1 and 100");
        }

        if (!List.of("id", "firstName", "lastName", "email").contains(sortBy)) {
            throw new IllegalArgumentException("Invalid sort field");
        }

        Sort sort = direction.equalsIgnoreCase("desc")
                ? Sort.by(sortBy).descending()
                : Sort.by(sortBy).ascending();

        Pageable pageable = PageRequest.of(page, size, sort);

        Page<User> users;

        if (search == null || search.isBlank()) {
            users = userRepository.findAll(pageable);
        } else {
            users = userRepository
                    .findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
                            search, search, search, pageable
                    );
        }

        return users.map(this::mapToResponse);
    }

    public UserResponse createUser(
            CreateUserRequest request,
            MultipartFile profileImage) {
        System.out.println(">>> CREATE USER CONTROLLER HIT <<<");
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email already exists");
        }

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        if (!role.isActive()) {
            throw new IllegalArgumentException("Cannot assign an inactive role");
        }

        String roleName = role.getName();

        boolean warehouseRequired =
                roleName.equals("BRANCH_MANAGER")
                        || roleName.equals("WAREHOUSE_STAFF");

        if (warehouseRequired && request.getWarehouseId() == null) {
            throw new IllegalArgumentException(
                    "A warehouse assignment is required for this role"
            );
        }

        Warehouse warehouse = null;

        if (request.getWarehouseId() != null) {
            warehouse = warehouseRepository.findById(request.getWarehouseId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Warehouse not found"));
        }

        User user = new User();
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);
        user.setWarehouse(warehouse);

        if (profileImage != null && !profileImage.isEmpty()) {
            user.setProfileImage(
                    fileStorageService.storeProfileImage(profileImage)
            );
        }
        System.out.println("Stored image filename: " + user.getProfileImage());
        try {
            System.out.println(">>> USER SERVICE CREATE HIT <<<");
            System.out.println("Stored image filename: " + user.getProfileImage());
            User savedUser = userRepository.save(user);
            System.out.println("Saved image filename: " + savedUser.getProfileImage());
            return mapToResponse(savedUser);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Email already exists", e);
        }
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        return mapToResponse(user);
    }

    public UserResponse updateUser(
            Long id,
            UpdateUserRequest request,
            MultipartFile profileImage) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (userRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new DuplicateResourceException("Email already exists");
        }

        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() ->
                        new ResourceNotFoundException("Role not found"));

        if (!role.isActive()) {
            throw new IllegalArgumentException(
                    "Cannot assign an inactive role"
            );
        }

        boolean warehouseRequired =
                role.getName().equals("BRANCH_MANAGER") ||
                        role.getName().equals("WAREHOUSE_STAFF");

        if (warehouseRequired && request.getWarehouseId() == null) {
            throw new IllegalArgumentException(
                    "A warehouse assignment is required for this role"
            );
        }

        Warehouse warehouse = null;

        if (request.getWarehouseId() != null) {
            warehouse = warehouseRepository.findById(request.getWarehouseId())
                    .orElseThrow(() ->
                            new ResourceNotFoundException("Warehouse not found"));
        }

        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setEmail(request.getEmail());
        user.setRole(role);
        user.setWarehouse(warehouse);

        String oldProfileImage = user.getProfileImage();

        if (profileImage != null && !profileImage.isEmpty()) {
            String newProfileImage =
                    fileStorageService.storeProfileImage(profileImage);

            user.setProfileImage(newProfileImage);
        }

        try {
            User updatedUser = userRepository.save(user);
            if (profileImage != null && !profileImage.isEmpty()) {
                fileStorageService.deleteProfileImage(oldProfileImage);
            }
            return mapToResponse(updatedUser);
        } catch (DataIntegrityViolationException e) {
            throw new DuplicateResourceException("Email already exists", e);
        }
    }

    public UserResponse updateUserStatus(Long id, boolean active) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (!active && authentication != null
                && user.getEmail().equalsIgnoreCase(authentication.getName())) {
            throw new IllegalArgumentException(
                    "You cannot deactivate your own account"
            );
        }

        if (!active && user.isActive()) {
            long activeAdminCount = userRepository.countByRole_NameAndActiveTrue("ADMIN");

            if (user.getRole().getName().equals("ADMIN") && activeAdminCount <= 1) {
                throw new IllegalArgumentException(
                        "Cannot deactivate the last active administrator"
                );
            }
        }

        user.setActive(active);

        User updatedUser = userRepository.save(user);
        return mapToResponse(updatedUser);
    }

    private UserResponse mapToResponse(User user) {
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().getId(),
                user.getRole().getName(),
                user.getWarehouse() != null ? user.getWarehouse().getId() : null,
                user.getWarehouse() != null ? user.getWarehouse().getName() : null,
                user.getProfileImage() != null
                        ? "/api/users/" + user.getId() + "/profile-image"
                        : null,
                user.isActive()
        );
    }

    public Path getProfileImagePath(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        return fileStorageService.getProfileImagePath(user.getProfileImage());
    }
}
