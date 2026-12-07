package com.wholesale.store.sourcing.controller;

import com.wholesale.store.common.response.ApiResponse;
import com.wholesale.store.sourcing.dto.CreateSourcingTripRequest;
import com.wholesale.store.sourcing.dto.SourcingTripResponse;
import com.wholesale.store.sourcing.service.SourcingTripService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/sourcing")
@RequiredArgsConstructor
public class SourcingTripController {

    private final SourcingTripService sourcingTripService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<SourcingTripResponse> create(@RequestBody CreateSourcingTripRequest request) {
        return ApiResponse.<SourcingTripResponse>builder()
                .success(true)
                .message("Sourcing trip recorded successfully")
                .data(sourcingTripService.create(request))
                .build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<SourcingTripResponse> update(
            @PathVariable Integer id,
            @RequestBody CreateSourcingTripRequest request
    ) {
        return ApiResponse.<SourcingTripResponse>builder()
                .success(true)
                .message("Sourcing trip updated successfully")
                .data(sourcingTripService.update(id, request))
                .build();
    }

    @GetMapping
    public ApiResponse<List<SourcingTripResponse>> getAll() {
        return ApiResponse.<List<SourcingTripResponse>>builder()
                .success(true)
                .message("Sourcing trips fetched successfully")
                .data(sourcingTripService.getAll())
                .build();
    }

    @GetMapping("/page")
    public ApiResponse<Page<SourcingTripResponse>> getPaginated(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ApiResponse.<Page<SourcingTripResponse>>builder()
                .success(true)
                .message("Paginated trips fetched successfully")
                .data(sourcingTripService.getPaginated(page, size))
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<SourcingTripResponse> getById(@PathVariable Integer id) {
        return ApiResponse.<SourcingTripResponse>builder()
                .success(true)
                .message("Sourcing trip details fetched")
                .data(sourcingTripService.getById(id))
                .build();
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        sourcingTripService.delete(id);
        return ApiResponse.<Void>builder()
                .success(true)
                .message("Sourcing trip removed successfully")
                .build();
    }
}
