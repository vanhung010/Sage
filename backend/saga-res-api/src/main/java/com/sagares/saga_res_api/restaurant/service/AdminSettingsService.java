package com.sagares.saga_res_api.restaurant.service;

import com.sagares.saga_res_api.common.exception.BusinessException;
import com.sagares.saga_res_api.restaurant.entity.BusinessConfig;
import com.sagares.saga_res_api.restaurant.repository.BusinessConfigRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import tools.jackson.databind.JsonNode;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminSettingsService {

    private final BusinessConfigRepository repository;


    // ==================================================
    // RESPONSE
    // ==================================================

    /**
     * Dữ liệu trả về cho ba tab trên giao diện Admin.
     */
    public record Settings(
            Map<String, Integer> booking,
            Map<String, Integer> duration,
            Map<String, Integer> changes
    ) {}


    // ==================================================
    // DANH SÁCH CẤU HÌNH THEO NHÓM
    // ==================================================

    private static final Map<String, List<String>> GROUPS =
            Map.of(

                    // Tab 1: Quy tắc đặt bàn
                    "booking", List.of(
                            "maxPartySize",
                            "autoConfirmThreshold",
                            "largeGroupThreshold",
                            "minAdvanceHours",
                            "minAdvanceHoursLargeGroup",
                            "maxAdvanceDays",
                            "maxActiveReservationsPerCustomer"
                    ),

                    // Tab 2: Thời lượng và dọn bàn
                    "duration", List.of(
                            "minDurationMinutes",
                            "maxDurationMinutes",
                            "bufferMinutes",
                            "timeSlotStepMinutes",
                            "defaultDurationMinutes"
                    ),

                    // Tab 3: Đổi, hủy và đến trễ
                    "changes", List.of(
                            "cancelChangeDeadlineHours",
                            "maxRescheduleCount",
                            "pendingAutoCancelHours",
                            "noShowGraceMinutes",
                            "reminderHoursBefore"
                    )
            );


    // ==================================================
    // CÁC TRƯỜNG CHỈ ĐỌC
    // ==================================================

    private static final Set<String> READ_ONLY =
            Set.of(

                    // Tự tính từ autoConfirmThreshold.
                    "largeGroupThreshold",

                    // Backend hiện tại yêu cầu bước 15 phút.
                    "timeSlotStepMinutes",

                    // Hai cấu hình chưa được service sử dụng.
                    "defaultDurationMinutes",
                    "reminderHoursBefore"
            );


    // ==================================================
    // MAPPING TÊN TRƯỜNG JSON VÀ DATABASE
    // ==================================================

    /**
     * Ví dụ:
     *
     * maxPartySize -> max_party_size
     * bufferMinutes -> buffer_minutes
     * minAdvanceHours -> min_advance_hours
     */
    private static final Map<String, String> KEYS =
            GROUPS.values()
                    .stream()
                    .flatMap(Collection::stream)
                    .collect(
                            Collectors.toUnmodifiableMap(
                                    Function.identity(),

                                    name -> name
                                            .replaceAll("([A-Z])", "_$1")
                                            .toLowerCase(Locale.ROOT)
                            )
                    );


    // ==================================================
    // 1. XEM TOÀN BỘ CẤU HÌNH
    // ==================================================

    public Settings get() {

        // Chỉ lấy các cấu hình đã được khai báo.
        var values = read(
                repository.findAllById(KEYS.values())
        );

        // Kiểm tra dữ liệu hiện có trong database.
        validate(values, true);

        // Phân nhóm dữ liệu trả về.
        return response(values);
    }


    // ==================================================
    // 2. CẬP NHẬT CẤU HÌNH THEO NHÓM
    // ==================================================

    @Transactional
    public Settings update(
            String group,
            JsonNode body
    ) {

        // ----------------------------------------------
        // 2.1. Kiểm tra nhóm cấu hình
        // ----------------------------------------------

        var fields = GROUPS.get(group);

        if (fields == null) {
            throw new BusinessException(
                    HttpStatus.NOT_FOUND,

                    "SETTINGS_GROUP_NOT_FOUND",

                    "Nhóm cấu hình không tồn tại."
            );
        }


        // ----------------------------------------------
        // 2.2. Kiểm tra request body
        // ----------------------------------------------

        if (
                body == null ||
                        !body.isObject() ||
                        body.isEmpty()
        ) {
            throw bad(
                    "EMPTY_PATCH",

                    "Cần gửi ít nhất một trường cấu hình."
            );
        }


        // ----------------------------------------------
        // 2.3. Kiểm tra từng trường được gửi lên
        // ----------------------------------------------

        Map<String, Integer> patch = new HashMap<>();

        for (var item : body.properties()) {

            String field = item.getKey();

            JsonNode number = item.getValue();


            // Không cho phép sửa trường thuộc nhóm khác
            // hoặc trường không được khai báo.
            if (!fields.contains(field)) {
                throw bad(
                        "INVALID_CONFIG_FIELD",

                        "Trường không thuộc nhóm này: " + field
                );
            }


            // Không cho phép cập nhật trường chỉ đọc.
            if (READ_ONLY.contains(field)) {
                throw bad(
                        "READ_ONLY_CONFIG",

                        "Trường chỉ đọc: " + field
                );
            }


            // Chỉ chấp nhận số nguyên trong phạm vi int.
            // Từ chối null, chuỗi, số thập phân, boolean.
            if (
                    !number.isIntegralNumber() ||
                            !number.canConvertToInt()
            ) {
                throw bad(
                        "INVALID_CONFIG_VALUE",

                        field + " phải là số nguyên 32 bit."
                );
            }


            // Lưu giá trị hợp lệ vào Map tạm.
            patch.put(
                    field,
                    number.intValue()
            );
        }

        var rows = repository.lockSettings(
                KEYS.values()
        );


        // Đọc dữ liệu hiện tại sau khi đã lấy khóa.
        var values = read(rows);


        // ----------------------------------------------
        // 2.5. Gộp dữ liệu mới với dữ liệu hiện tại
        // ----------------------------------------------

        values.putAll(patch);


        // ----------------------------------------------
        // 2.6. Tự tính ngưỡng nhóm đông
        // ----------------------------------------------

        if (
                patch.containsKey("autoConfirmThreshold")
        ) {
            int threshold = patch.get(
                    "autoConfirmThreshold"
            );

            if (threshold < 1 || threshold > 12) {
                throw bad(
                        "INVALID_CONFIG_VALUE",

                        "Ngưỡng tự xác nhận phải từ 1 đến 12."
                );
            }

            // Ví dụ:
            // Tự xác nhận tối đa 4 khách.
            // Cần nhân viên duyệt từ 5 khách.
            values.put(
                    "largeGroupThreshold",
                    threshold + 1
            );
        }


        // ----------------------------------------------
        // 2.7. Validate toàn bộ cấu hình sau khi gộp
        // ----------------------------------------------

        validate(values, false);


        // ----------------------------------------------
        // 2.8. Chuẩn bị dữ liệu cần cập nhật
        // ----------------------------------------------

        Map<String, String> updates = new HashMap<>();

        patch.keySet().forEach(key ->
                updates.put(
                        KEYS.get(key),

                        values.get(key).toString()
                )
        );


        // Nếu thay đổi ngưỡng tự xác nhận
        // thì phải lưu thêm ngưỡng nhóm đông.
        if (
                patch.containsKey("autoConfirmThreshold")
        ) {
            updates.put(
                    "large_group_threshold",

                    values.get(
                            "largeGroupThreshold"
                    ).toString()
            );
        }


        // ----------------------------------------------
        // 2.9. Cập nhật entity
        // ----------------------------------------------

        for (BusinessConfig row : rows) {

            String next = updates.get(
                    row.getConfigKey()
            );

            // Chỉ cập nhật giá trị thực sự thay đổi.
            if (
                    next != null &&
                            !next.equals(row.getConfigValue())
            ) {
                row.setConfigValue(next);
            }
        }


        // JPA Dirty Checking sẽ thực hiện UPDATE.
        repository.flush();


        // ----------------------------------------------
        // 2.10. Trả cấu hình mới cho frontend
        // ----------------------------------------------

        return response(values);
    }


    // ==================================================
    // 3. ĐỌC VÀ CHUYỂN ĐỔI DỮ LIỆU DATABASE
    // ==================================================

    private Map<String, Integer> read(
            List<BusinessConfig> rows
    ) {

        // Database lưu config_value dưới dạng String.
        Map<String, String> raw = new HashMap<>();

        rows.forEach(row ->
                raw.put(
                        row.getConfigKey(),
                        row.getConfigValue()
                )
        );


        Map<String, Integer> values = new HashMap<>();

        KEYS.forEach((field, key) -> {

            String text = raw.get(key);


            // Thiếu cấu hình trong database.
            if (
                    text == null ||
                            text.isBlank()
            ) {
                throw invalid(
                        "Thiếu cấu hình: " + key
                );
            }


            try {
                values.put(
                        field,

                        Integer.parseInt(text.trim())
                );

            } catch (NumberFormatException e) {

                throw invalid(
                        "Cấu hình phải là số nguyên: " + key
                );
            }
        });

        return values;
    }


    // ==================================================
    // 4. KIỂM TRA RÀNG BUỘC NGHIỆP VỤ
    // ==================================================

    private void validate(
            Map<String, Integer> v,
            boolean stored
    ) {

        int max = v.get("maxPartySize");

        int auto = v.get("autoConfirmThreshold");

        int lead = v.get(
                "minAdvanceHoursLargeGroup"
        );

        int min = v.get("minDurationMinutes");

        int longest = v.get("maxDurationMinutes");


        String error = null;


        // ----------------------------------------------
        // Tất cả cấu hình đều không âm
        // ----------------------------------------------

        if (
                v.values()
                        .stream()
                        .anyMatch(n -> n < 0)
        ) {

            error =
                    "Các giá trị cấu hình không được âm.";
        }


        // ----------------------------------------------
        // BR-11 và BR-20
        // Giới hạn số khách và ngưỡng tự xác nhận
        // ----------------------------------------------

        else if (max < 1 || max > 12 || auto < 1 || auto > max) {
            error = "Cần 1 ≤ ngưỡng tự xác nhận ≤ số khách tối đa ≤ 12.";
        }


        // ----------------------------------------------
        // Ngưỡng nhóm đông phải đồng bộ
        // ----------------------------------------------

        else if (v.get("largeGroupThreshold") != auto + 1) {
            error = "Ngưỡng cần duyệt phải bằng ngưỡng tự xác nhận cộng 1.";
        }

        // ----------------------------------------------
        // BR-27
        // Số đơn hoạt động tối đa mỗi khách
        // ----------------------------------------------

        else if (v.get("maxActiveReservationsPerCustomer") < 1) {
            error = "Mỗi khách phải được phép có ít nhất 1 đơn đang hoạt động.";
        }


        // ----------------------------------------------
        // BR-08
        // Thời gian đặt trước của nhóm đông
        // ----------------------------------------------

        else if (
                lead < v.get("minAdvanceHours")
        ) {

            error =
                    "Nhóm đông phải đặt trước ít nhất bằng nhóm thường.";
        }


        // ----------------------------------------------
        // BR-08 và BR-21
        // Phải dành ít nhất 1 giờ để nhân viên duyệt đơn
        // ----------------------------------------------

        else if (
                lead <= v.get("pendingAutoCancelHours")
        ) {

            error =
                    "Phải dành ít nhất 1 giờ để duyệt đơn nhóm đông.";
        }


        // ----------------------------------------------
        // BR-03
        // Bước chọn giờ cố định 15 phút
        // ----------------------------------------------

        else if (
                v.get("timeSlotStepMinutes") != 15
        ) {

            error =
                    "Bước chọn giờ phải là 15 phút.";
        }


        // ----------------------------------------------
        // BR-04
        // Kiểm tra thời lượng sử dụng bàn
        // ----------------------------------------------

        else if (
                min < 60 ||
                        longest > 180 ||
                        min > longest ||
                        min % 15 != 0 ||
                        longest % 15 != 0
        ) {

            error =
                    "Thời lượng phải từ 60 đến 180 phút, chia hết cho 15 và min ≤ max.";
        }


        // ----------------------------------------------
        // Giới hạn kiểu SMALLINT của database
        // ----------------------------------------------

        else if (
                v.get("bufferMinutes") > Short.MAX_VALUE ||
                        v.get("maxRescheduleCount") > Short.MAX_VALUE
        ) {

            error =
                    "Thời gian dọn bàn và số lần đổi lịch không được vượt 32767.";
        }


        // ----------------------------------------------
        // Trả lỗi tương ứng
        // ----------------------------------------------

        if (error != null) {

            throw stored
                    ? invalid(error)
                    : bad(
                    "INVALID_CONFIG_VALUE",
                    error
            );
        }
    }


    // ==================================================
    // 5. TẠO RESPONSE
    // ==================================================

    private Settings response(
            Map<String, Integer> values
    ) {

        return new Settings(

                group(values, "booking"),

                group(values, "duration"),

                group(values, "changes")
        );
    }


    // ==================================================
    // 6. PHÂN NHÓM CẤU HÌNH
    // ==================================================

    private Map<String, Integer> group(
            Map<String, Integer> values,
            String name
    ) {

        Map<String, Integer> result =
                new LinkedHashMap<>();

        GROUPS.get(name).forEach(key ->
                result.put(
                        key,
                        values.get(key)
                )
        );

        return result;
    }


    // ==================================================
    // 7. LỖI CẤU HÌNH TRONG DATABASE
    // ==================================================

    private BusinessException invalid(
            String message
    ) {

        return new BusinessException(
                HttpStatus.INTERNAL_SERVER_ERROR,

                "RESERVATION_CONFIG_INVALID",

                message
        );
    }


    // ==================================================
    // 8. LỖI DỮ LIỆU NGƯỜI DÙNG GỬI LÊN
    // ==================================================

    private BusinessException bad(
            String code,
            String message
    ) {

        return new BusinessException(
                HttpStatus.BAD_REQUEST,

                code,

                message
        );
    }
}