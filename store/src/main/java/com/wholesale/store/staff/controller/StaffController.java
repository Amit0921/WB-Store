package com.wholesale.store.staff.controller;

import com.wholesale.store.common.response.ApiResponse;
import com.wholesale.store.staff.dto.*;
import com.wholesale.store.staff.service.StaffService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/staff")
@RequiredArgsConstructor
public class StaffController {

    private final StaffService staffService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<StaffResponse> createStaff(@RequestBody CreateStaffRequest request) {
        return ApiResponse.<StaffResponse>builder()
                .success(true)
                .message("Staff member created successfully")
                .data(staffService.createStaff(request))
                .build();
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<StaffResponse> updateStaff(
            @PathVariable Integer id,
            @RequestBody CreateStaffRequest request
    ) {
        return ApiResponse.<StaffResponse>builder()
                .success(true)
                .message("Staff details updated")
                .data(staffService.updateStaff(id, request))
                .build();
    }

    @GetMapping
    public ApiResponse<List<StaffResponse>> getAllStaff() {
        return ApiResponse.<List<StaffResponse>>builder()
                .success(true)
                .message("Staff directory fetched")
                .data(staffService.getAllStaff())
                .build();
    }

    @GetMapping("/{id}")
    public ApiResponse<StaffResponse> getStaffById(@PathVariable Integer id) {
        return ApiResponse.<StaffResponse>builder()
                .success(true)
                .message("Staff profile fetched")
                .data(staffService.getStaffById(id))
                .build();
    }

    @PostMapping("/advances")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<StaffAdvanceResponse> recordAdvance(@RequestBody CreateAdvanceRequest request) {
        return ApiResponse.<StaffAdvanceResponse>builder()
                .success(true)
                .message("Advance disbursed and logged successfully")
                .data(staffService.recordAdvance(request))
                .build();
    }

    @GetMapping("/advances")
    public ApiResponse<List<StaffAdvanceResponse>> getAdvances(
            @RequestParam(required = false) String month
    ) {
        return ApiResponse.<List<StaffAdvanceResponse>>builder()
                .success(true)
                .message("Staff advances fetched")
                .data(staffService.getAdvances(month))
                .build();
    }

    @PostMapping("/settlements")
    @PreAuthorize("hasAnyRole('ADMIN','MANAGER')")
    public ApiResponse<SalarySettlementResponse> settleSalary(@RequestBody SalarySettlementRequest request) {
        return ApiResponse.<SalarySettlementResponse>builder()
                .success(true)
                .message("Salary settled and payout logged successfully")
                .data(staffService.settleSalary(request))
                .build();
    }

    @GetMapping("/settlements")
    public ApiResponse<List<SalarySettlementResponse>> getSettlements(
            @RequestParam(required = false) String month
    ) {
        return ApiResponse.<List<SalarySettlementResponse>>builder()
                .success(true)
                .message("Salary settlements fetched")
                .data(staffService.getSettlements(month))
                .build();
    }
}
