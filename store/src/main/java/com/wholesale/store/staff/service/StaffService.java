package com.wholesale.store.staff.service;

import com.wholesale.store.staff.dto.*;

import java.util.List;

public interface StaffService {

    StaffResponse createStaff(CreateStaffRequest request);

    StaffResponse updateStaff(Integer id, CreateStaffRequest request);

    StaffResponse getStaffById(Integer id);

    List<StaffResponse> getAllStaff();

    StaffAdvanceResponse recordAdvance(CreateAdvanceRequest request);

    List<StaffAdvanceResponse> getAdvances(String monthPeriod);

    SalarySettlementResponse settleSalary(SalarySettlementRequest request);

    List<SalarySettlementResponse> getSettlements(String monthPeriod);
}
