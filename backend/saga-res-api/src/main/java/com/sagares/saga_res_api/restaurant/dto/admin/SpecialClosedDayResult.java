package com.sagares.saga_res_api.restaurant.dto.admin;

import java.time.LocalDate;
import java.util.List;

public record SpecialClosedDayResult(
        Long id,
        LocalDate closedDate,
        String reason,
        List<Long> impactedReservationIds
) {}
