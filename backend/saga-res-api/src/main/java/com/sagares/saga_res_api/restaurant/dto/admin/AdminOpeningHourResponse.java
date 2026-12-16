package com.sagares.saga_res_api.restaurant.dto.admin;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.util.List;

@Schema(
        description = "Thông tin lịch mở cửa dành cho Admin"
)
public record AdminOpeningHourResponse(

        @Schema(
                description = "ID ngày trong tuần",
                example = "1"
        )
        Short id,

        @Schema(
                description = "Ngày trong tuần",
                example = "MONDAY"
        )
        DayOfWeek dayOfWeek,

        @Schema(
                description = "Giờ mở cửa",
                example = "10:00:00",
                nullable = true
        )
        LocalTime openTime,

        @Schema(
                description = "Giờ đóng cửa",
                example = "22:00:00",
                nullable = true
        )
        LocalTime closeTime,

        @Schema(
                description = "Trạng thái nghỉ cả ngày",
                example = "false"
        )
        boolean closed,

        @Schema(
                description = "Danh sách ID đơn bị ảnh hưởng"
        )
        List<Long> impactedReservationIds,

        @Schema(
                description = "Hỗ trợ cập nhật trạng thái nghỉ",
                example = "true"
        )
        boolean supportsClosedUpdate

) {
    public AdminOpeningHourResponse(
            Short id,
            DayOfWeek dayOfWeek,
            LocalTime openTime,
            LocalTime closeTime,
            boolean closed,
            List<Long> impactedReservationIds
    ) {
        this(
                id,
                dayOfWeek,
                openTime,
                closeTime,
                closed,
                impactedReservationIds,
                true
        );
    }

    public AdminOpeningHourResponse(
            Short id,
            DayOfWeek dayOfWeek,
            LocalTime openTime,
            LocalTime closeTime,
            boolean closed
    ) {
        this(
                id,
                dayOfWeek,
                openTime,
                closeTime,
                closed,
                List.of()
        );
    }
}