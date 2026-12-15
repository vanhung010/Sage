package com.sagares.saga_res_api.account.dto;

import com.sagares.saga_res_api.account.entity.Account;
import com.sagares.saga_res_api.account.entity.AccountRole;

import java.time.Instant;

public record AccountAdminResponse(
        Long id,
        String email,
        String fullName,
        String phone,
        AccountRole role,
        boolean locked,
        Instant createdAt
) {

    public static AccountAdminResponse from(Account a) {
        return new AccountAdminResponse(
                a.getId(),
                a.getEmail(),
                a.getFullName(),
                a.getPhone(),
                a.getRole(),
                a.isLocked(),
                a.getCreatedAt()
        );
    }
}