package com.sagares.saga_res_api.restaurant.service;

import com.sagares.saga_res_api.common.exception.BusinessException;
import com.sagares.saga_res_api.restaurant.dto.OpeningHourResponse;
import com.sagares.saga_res_api.restaurant.dto.RestaurantResponse;
import com.sagares.saga_res_api.restaurant.dto.admin.UpdateRestaurantRequest;
import com.sagares.saga_res_api.restaurant.entity.OpeningHour;
import com.sagares.saga_res_api.restaurant.entity.RestaurantInfo;
import com.sagares.saga_res_api.restaurant.repository.OpeningHourRepository;
import com.sagares.saga_res_api.restaurant.repository.RestaurantInfoRepository;
import com.sagares.saga_res_api.restaurant.repository.SpecialClosedDayRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;

import static com.sagares.saga_res_api.reservation.service.ReservationSettingsService.RESTAURANT_ZONE;
import static org.springframework.http.HttpStatus.BAD_REQUEST;

@Service
@Transactional(readOnly = true)
public class RestaurantInfoService {
    private final RestaurantInfoRepository profiles;
    private final OpeningHourRepository hours;
    private final SpecialClosedDayRepository holidays;
    private final Clock clock;

    public RestaurantInfoService(RestaurantInfoRepository profiles, OpeningHourRepository hours,
                                 SpecialClosedDayRepository holidays, Clock clock) {
        this.profiles = profiles;
        this.hours = hours;
        this.holidays = holidays;
        this.clock = clock;
    }

    public RestaurantResponse get() {
        // UC-04: nếu chưa cấu hình hồ sơ, vẫn hiển thị lịch, không ghi DB khi GET.
        return toResponse(profiles.findById((short) 1).orElseGet(RestaurantInfo::new));
    }

    @Transactional
    public RestaurantResponse update(UpdateRestaurantRequest request) {
        if (request.name() == null && request.description() == null && request.address() == null
                && request.phone() == null && request.contactEmail() == null) {
            throw new BusinessException(BAD_REQUEST, "EMPTY_PATCH", "Cần cung cấp thông tin muốn cập nhật");
        }
        profiles.insertIfMissing();
        var info = profiles.lockProfile().orElseThrow();
        if (request.name() != null) info.setName(request.name());
        if (request.address() != null) info.setAddress(request.address());
        if (request.phone() != null) info.setPhone(request.phone());
        if (request.contactEmail() != null) info.setContactEmail(request.contactEmail());
        if (request.description() != null) {
            info.setDescription(request.description().isBlank() ? null : request.description());
        }
        if (blank(info.getName()) || blank(info.getAddress()) || blank(info.getPhone())
                || blank(info.getContactEmail())) {
            throw new BusinessException(BAD_REQUEST, "RESTAURANT_REQUIRED_FIELDS",
                    "Cần nhập tên nhà hàng, địa chỉ, điện thoại và email liên hệ");
        }
        return toResponse(profiles.saveAndFlush(info));
    }

    private boolean blank(String value) {
        return value == null || value.isBlank();
    }

    private RestaurantResponse toResponse(RestaurantInfo info) {
        LocalDate today = LocalDate.now(clock.withZone(RESTAURANT_ZONE));
        var next = holidays.findFirstByClosedDateGreaterThanEqualOrderByClosedDateAsc(today)
                .map(d -> new RestaurantResponse.UpcomingClosure(d.getClosedDate(), d.getReason()))
                .orElse(null);

        // Ngày nghỉ đặc biệt được ưu tiên hơn lịch tuần. Chủ nhật có khóa 0.
        OpeningHourResponse schedule;
        if (next != null && next.closedDate().equals(today)) {
            schedule = new OpeningHourResponse(today.getDayOfWeek(), null, null, true);
        } else {
            short id = (short) (today.getDayOfWeek().getValue() % 7);
            schedule = hours.findById(id).map(h -> todayHours(today, h)).orElse(null);
        }
        return new RestaurantResponse(info.getName(), info.getDescription(), info.getAddress(),
                info.getPhone(), info.getContactEmail(), info.getCoverImageUrl(), today, schedule, next);
    }

    private OpeningHourResponse todayHours(LocalDate today, OpeningHour hour) {
        if (hour.isClosed()) return new OpeningHourResponse(today.getDayOfWeek(), null, null, true);
        if (hour.getOpenTime() == null || hour.getCloseTime() == null
                || !hour.getOpenTime().isBefore(hour.getCloseTime())) return null;
        return new OpeningHourResponse(today.getDayOfWeek(), hour.getOpenTime(), hour.getCloseTime(), false);
    }
}
