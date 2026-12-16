package com.sagares.saga_res_api.restaurant.dto.admin;

import com.sagares.saga_res_api.restaurant.entity.SpecialClosedDay;

import java.time.LocalDate;

public record SpecialClosedDayResponse(Long id, LocalDate closedDate, String reason) {
    public static SpecialClosedDayResponse from(SpecialClosedDay d) {
        return new SpecialClosedDayResponse(d.getId(), d.getClosedDate(), d.getReason());
    }
}
