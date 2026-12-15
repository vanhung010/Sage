package com.sagares.saga_res_api.account.controller;

import com.sagares.saga_res_api.account.dto.*;
import com.sagares.saga_res_api.account.entity.AccountRole;
import com.sagares.saga_res_api.account.service.AccountService;
import com.sagares.saga_res_api.account.service.AdminAccountService;
import com.sagares.saga_res_api.common.dto.PageResponse;
import com.sagares.saga_res_api.security.AuthenticatedUser;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import lombok.RequiredArgsConstructor;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    private final AdminAccountService admin;

    public record SetAccountRoleRequest(@NotNull(message = "Vui lòng chọn vai trò") AccountRole role) {
    }
    public record SetAccountLockRequest(
            @NotNull(message = "Thiếu trạng thái khóa")
            Boolean locked
    ) {}

    /**
     * API tạo tài khoản hiện có.
     * Giữ URL cũ để tránh ảnh hưởng frontend.
     */
    @PostMapping({"/accounts", "/acocunt"})
    public AccountResponse createAccount(
            @RequestBody CreateAaccountRequestDTO request
    ) {

        return accountService.create(request);
    }

    /**
     * API danh sách, tìm kiếm, lọc và phân trang.
     */
    @GetMapping("/accounts")
    public PageResponse<AccountAdminResponse> list(

            @RequestParam(name = "search", required = false)
            String search,
            @RequestParam(name = "role", required = false)
            AccountRole role,
            @RequestParam(name = "locked", required = false)
            Boolean locked,
            @RequestParam(name = "page", defaultValue = "0")
            int page,
            @RequestParam(name = "size", defaultValue = "20")
            int size
    ) {

        return admin.list(
                search,
                role,
                locked,
                page,
                size
        );
    }

    /**
     * API chi tiết tài khoản.
     */
    @GetMapping("/accounts/{id}")
    public AccountAdminResponse detail(
            @PathVariable("id") Long id
    ) {

        return admin.detail(id);
    }

    /**
     * API thay đổi vai trò.
     */
    @PatchMapping("/accounts/{id}/role")
    public AccountAdminResponse changeRole(

            @PathVariable("id")
            Long id,

            @Valid
            @RequestBody
            SetAccountRoleRequest body,

            @AuthenticationPrincipal
            AuthenticatedUser actor
    ) {

        return admin.changeRole(
                id,
                body.role(),
                actor.accountId()
        );
    }

    /**
     * API khóa hoặc mở khóa tài khoản.
     */
    @PatchMapping("/accounts/{id}/lock")
    public AccountAdminResponse setLocked(

            @PathVariable("id")
            Long id,

            @Valid
            @RequestBody
            SetAccountLockRequest body,

            @AuthenticationPrincipal
            AuthenticatedUser actor
    ) {

        return admin.setLocked(
                id,
                body.locked(),
                actor.accountId()
        );
    }
}