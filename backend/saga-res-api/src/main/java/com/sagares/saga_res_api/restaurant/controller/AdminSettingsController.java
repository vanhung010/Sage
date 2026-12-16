package com.sagares.saga_res_api.restaurant.controller;

import com.sagares.saga_res_api.restaurant.service.AdminSettingsService;
import com.sagares.saga_res_api.restaurant.service.AdminSettingsService.Settings;

import lombok.RequiredArgsConstructor;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import tools.jackson.databind.JsonNode;

@RestController
@RequestMapping("/api/admin/settings")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final AdminSettingsService service;


    // ==================================================
    //    // GET /api/admin/settings
    // ==================================================

    /**
     * Lấy toàn bộ cấu hình nghiệp vụ nhà hàng.
     */
    @GetMapping
    public Settings get() {
        return service.get();
    }


    // ==================================================
    // PATCH /api/admin/settings/{group}
    // ==================================================

    /**
     * Cập nhật cấu hình theo từng nhóm.
     *
     * booking  - Quy tắc đặt bàn.
     * duration - Thời lượng và dọn bàn.
     * changes  - Đổi, hủy và đến trễ.
     */
    @PatchMapping("/{group}")
    public Settings update(@PathVariable("group") String group, @RequestBody JsonNode body) {
        return service.update(group, body);
    }
}