package com.sagares.saga_res_api.restaurant.controller;

import com.sagares.saga_res_api.restaurant.dto.RestaurantResponse;
import com.sagares.saga_res_api.restaurant.dto.admin.UpdateRestaurantRequest;
import com.sagares.saga_res_api.restaurant.service.RestaurantInfoService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@Tag(name = "Restaurant")
public class RestaurantController {
    private final RestaurantInfoService service;

    public RestaurantController(RestaurantInfoService service) {
        this.service = service;
    }

    @GetMapping("/restaurant")
    public RestaurantResponse get() {
        return service.get();
    }

    @PatchMapping("/admin/restaurant")
    public RestaurantResponse update(@Valid @RequestBody UpdateRestaurantRequest request) {
        return service.update(request);
    }
}
