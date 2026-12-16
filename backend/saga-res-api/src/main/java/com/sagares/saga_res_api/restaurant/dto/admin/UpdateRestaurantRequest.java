package com.sagares.saga_res_api.restaurant.dto.admin;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

// PATCH chỉ cập nhật trường có giá trị. Không nhận coverImageUrl.
public record UpdateRestaurantRequest(
        @Size(max = 255) String name,
        String description,
        @Size(max = 255) String address,
        @Size(max = 50) String phone,
        @Email(message = "Email không hợp lệ") @Size(max = 255) String contactEmail
) {
    public UpdateRestaurantRequest {
        name = clean(name);
        description = clean(description);
        address = clean(address);
        phone = clean(phone);
        contactEmail = clean(contactEmail);
    }

    private static String clean(String text) {
        return text == null ? null : text.strip();
    }
}
