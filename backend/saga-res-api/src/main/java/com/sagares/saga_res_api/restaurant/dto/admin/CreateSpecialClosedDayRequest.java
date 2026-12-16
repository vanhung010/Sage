package com.sagares.saga_res_api.restaurant.dto.admin;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record CreateSpecialClosedDayRequest(
        @NotNull(message = "Vui lòng chọn ngày nghỉ") LocalDate closedDate,
        @Size(max = 255, message = "Lý do tối đa 255 ký tự") String reason
) {}
