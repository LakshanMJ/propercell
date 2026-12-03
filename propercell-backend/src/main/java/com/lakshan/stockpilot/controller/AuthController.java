
package com.lakshan.stockpilot.controller;

import com.lakshan.stockpilot.dto.auth.LoginRequest;
import com.lakshan.stockpilot.dto.auth.LoginResponse;
import com.lakshan.stockpilot.service.AuthService;
import com.lakshan.stockpilot.config.ApiRoutes;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping(ApiRoutes.LOGIN)
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request
    ) {
        return ResponseEntity.ok(authService.login(request));
    }
}
