package com.sagares.saga_res_api.restaurant.dto.admin;

import com.sagares.saga_res_api.restaurant.dto.DayOfWeekDeserializer;
import io.swagger.v3.oas.annotations.media.Schema;
import tools.jackson.databind.annotation.JsonDeserialize;

import java.time.DayOfWeek;
import java.time.LocalTime;

@Schema(
        description = "Cập nhật một phần lịch mở cửa"
)
public record UpdateOpeningHourRequest(

        @Schema(
                description = "Ngày trong tuần",
                example = "MONDAY",
                nullable = true
        )
        @JsonDeserialize(
                using = DayOfWeekDeserializer.class
        )
        DayOfWeek dayOfWeek,

        @Schema(
                description = "Giờ mở cửa",
                example = "09:30:00",
                type = "string",
                format = "time",
                nullable = true
        )
        LocalTime openTime,

        @Schema(
                description = "Giờ đóng cửa",
                example = "22:30:00",
                type = "string",
                format = "time",
                nullable = true
        )
        LocalTime closeTime,

        @Schema(
                description = "Trạng thái nghỉ cả ngày",
                example = "false",
                nullable = true
        )
        Boolean closed

) {
        // Giữ tương thích với constructor cũ.
        public UpdateOpeningHourRequest(
                DayOfWeek dayOfWeek,
                LocalTime openTime,
                LocalTime closeTime
        ) {
                this(
                        dayOfWeek,
                        openTime,
                        closeTime,
                        null
                );
        }
}