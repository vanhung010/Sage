package com.sagares.saga_res_api.restaurant.controller;

import com.sagares.saga_res_api.restaurant.dto.admin.CreateSpecialClosedDayRequest;
import com.sagares.saga_res_api.restaurant.dto.admin.SpecialClosedDayResponse;
import com.sagares.saga_res_api.restaurant.dto.admin.SpecialClosedDayResult;
import com.sagares.saga_res_api.restaurant.dto.admin.UpdateSpecialClosedDayRequest;
import com.sagares.saga_res_api.restaurant.service.SpecialClosedDayService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/special-closed-days")
@Tag(name = "Admin Special Closed Days")
public class AdminSpecialClosedDayController {
    private final SpecialClosedDayService service;

    public AdminSpecialClosedDayController(SpecialClosedDayService service) {
        this.service = service;
    }

    @GetMapping
    public List<SpecialClosedDayResponse> list(
            @RequestParam(name = "includePast", defaultValue = "false") boolean includePast) {
        return service.list(includePast);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public SpecialClosedDayResult create(@Valid @RequestBody CreateSpecialClosedDayRequest request) {
        return service.create(request);
    }

    @PatchMapping("/{id}")
    public SpecialClosedDayResult update(@PathVariable("id") Long id,
                                         @Valid @RequestBody UpdateSpecialClosedDayRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable("id") Long id) {
        service.delete(id);
    }
}
