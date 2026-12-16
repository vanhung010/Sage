package com.sagares.saga_res_api.restaurant.service;

import com.sagares.saga_res_api.common.exception.BusinessException;
import com.sagares.saga_res_api.reservation.repository.ReservationRepository;
import com.sagares.saga_res_api.restaurant.dto.admin.CreateSpecialClosedDayRequest;
import com.sagares.saga_res_api.restaurant.dto.admin.SpecialClosedDayResponse;
import com.sagares.saga_res_api.restaurant.dto.admin.SpecialClosedDayResult;
import com.sagares.saga_res_api.restaurant.dto.admin.UpdateSpecialClosedDayRequest;
import com.sagares.saga_res_api.restaurant.entity.SpecialClosedDay;
import com.sagares.saga_res_api.restaurant.repository.SpecialClosedDayRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.SQLException;
import java.time.Clock;
import java.time.LocalDate;
import java.util.List;

import static com.sagares.saga_res_api.reservation.service.ReservationSettingsService.RESTAURANT_ZONE;
import static org.springframework.http.HttpStatus.*;

@Service
@Transactional(readOnly = true)
public class SpecialClosedDayService {
    private final SpecialClosedDayRepository holidays;
    private final ReservationRepository reservations;
    private final Clock clock;

    public SpecialClosedDayService(SpecialClosedDayRepository holidays,
                                   ReservationRepository reservations, Clock clock) {
        this.holidays = holidays;
        this.reservations = reservations;
        this.clock = clock;
    }

    public List<SpecialClosedDayResponse> list(boolean includePast) {
        var days = includePast ? holidays.findAllByOrderByClosedDateAsc()
                : holidays.findAllByClosedDateGreaterThanEqualOrderByClosedDateAsc(today());
        return days.stream().map(SpecialClosedDayResponse::from).toList();
    }

    @Transactional
    public SpecialClosedDayResult create(CreateSpecialClosedDayRequest request) {
        var day = new SpecialClosedDay();
        day.setClosedDate(request.closedDate());
        day.setReason(normalize(request.reason()));
        return save(day);
    }

    @Transactional
    public SpecialClosedDayResult update(Long id, UpdateSpecialClosedDayRequest request) {
        if (request.closedDate() == null && request.reason() == null) {
            throw new BusinessException(BAD_REQUEST, "EMPTY_PATCH", "Cần cung cấp ngày nghỉ hoặc lý do");
        }
        var day = lock(id);
        if (request.closedDate() != null) day.setClosedDate(request.closedDate());
        if (request.reason() != null) day.setReason(normalize(request.reason()));
        return save(day);
    }

    @Transactional
    public void delete(Long id) {
        holidays.delete(lock(id));
    }

    private SpecialClosedDay lock(Long id) {
        return holidays.findByIdForUpdate(id).orElseThrow(() ->
                new BusinessException(NOT_FOUND, "SPECIAL_CLOSED_DAY_NOT_FOUND", "Không tìm thấy ngày nghỉ"));
    }

    private SpecialClosedDayResult save(SpecialClosedDay day) {
        LocalDate date = day.getClosedDate();
        if (date == null || date.isBefore(today())) {
            throw new BusinessException(BAD_REQUEST, "INVALID_CLOSED_DATE",
                    "Ngày nghỉ phải từ hôm nay trở đi");
        }

        // UNIQUE(closed_date) vẫn bảo vệ khi hai admin gửi cùng lúc.
        // Không truy vấn sau khi sửa entity trước khi vào try vì JPA có thể tự flush.
        SpecialClosedDay saved;
        try {
            saved = holidays.saveAndFlush(day);
        } catch (DataIntegrityViolationException ex) {
            if (ex.getMostSpecificCause() instanceof SQLException sql && "23505".equals(sql.getSQLState())) {
                throw new BusinessException(CONFLICT, "SPECIAL_CLOSED_DAY_EXISTS",
                        "Ngày này đã có trong lịch nghỉ");
            }
            throw ex;
        }

        // BR-48: chỉ cảnh báo, không cập nhật hoặc hủy đơn.
        var affected = reservations.findIdsOverlappingClosedDay(
                date.atStartOfDay(RESTAURANT_ZONE).toInstant(),
                date.plusDays(1).atStartOfDay(RESTAURANT_ZONE).toInstant(),
                clock.instant());
        return new SpecialClosedDayResult(saved.getId(), date, saved.getReason(), affected);
    }

    private LocalDate today() {
        return LocalDate.now(clock.withZone(RESTAURANT_ZONE));
    }

    private String normalize(String value) {
        return value == null || value.isBlank() ? null : value.strip();
    }
}
