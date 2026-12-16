package com.sagares.saga_res_api.restaurant.dto;

import java.time.LocalDate;

public record RestaurantResponse(
        String name,
        String description,
        String address,
        String phone,
        String contactEmail,
        String coverImageUrl,
        LocalDate today,
        OpeningHourResponse todayOpeningHour,
        UpcomingClosure nextSpecialClosedDay
) {
    // Không trả ID đơn đặt bàn ra API công khai.
    public record UpcomingClosure(LocalDate closedDate, String reason) {}
}
