package com.wholesale.store.staff.service.impl;

import com.wholesale.store.common.exception.BadRequestException;
import com.wholesale.store.common.exception.ResourceNotFoundException;
import com.wholesale.store.expenses.entity.Expense;
import com.wholesale.store.expenses.repo.ExpenseRepository;
import com.wholesale.store.staff.dto.*;
import com.wholesale.store.staff.entity.Staff;
import com.wholesale.store.staff.entity.StaffAdvance;
import com.wholesale.store.staff.entity.StaffSettlement;
import com.wholesale.store.staff.repo.StaffAdvanceRepository;
import com.wholesale.store.staff.repo.StaffRepository;
import com.wholesale.store.staff.repo.StaffSettlementRepository;
import com.wholesale.store.staff.service.StaffService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class StaffServiceImpl implements StaffService {

    private final StaffRepository staffRepository;
    private final StaffAdvanceRepository staffAdvanceRepository;
    private final StaffSettlementRepository staffSettlementRepository;
    private final ExpenseRepository expenseRepository;

    @Override
    @Transactional
    public StaffResponse createStaff(CreateStaffRequest request) {
        Staff staff = new Staff();
        populateStaff(staff, request);

        long count = staffRepository.count() + 1;
        staff.setStaffCode(String.format("STF-%03d", count));

        Staff saved = staffRepository.save(staff);
        return mapStaffToResponse(saved);
    }

    @Override
    @Transactional
    public StaffResponse updateStaff(Integer id, CreateStaffRequest request) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));

        populateStaff(staff, request);
        Staff saved = staffRepository.save(staff);
        return mapStaffToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public StaffResponse getStaffById(Integer id) {
        Staff staff = staffRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + id));
        return mapStaffToResponse(staff);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StaffResponse> getAllStaff() {
        return staffRepository.findByDeletedFalseOrderByNameAsc()
                .stream()
                .map(this::mapStaffToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public StaffAdvanceResponse recordAdvance(CreateAdvanceRequest request) {
        Staff staff = staffRepository.findById(request.getStaffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + request.getStaffId()));

        if ("LEFT".equalsIgnoreCase(staff.getStatus())) {
            throw new BadRequestException("Cannot disburse advance to inactive / former staff.");
        }

        BigDecimal amount = request.getAmount() != null ? request.getAmount() : BigDecimal.ZERO;
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BadRequestException("Advance amount must be greater than zero.");
        }

        LocalDate advDate = request.getAdvanceDate() != null ? request.getAdvanceDate() : LocalDate.now();
        String month = request.getMonthPeriod() != null ? request.getMonthPeriod() : advDate.toString().substring(0, 7);

        StaffAdvance advance = new StaffAdvance();
        advance.setStaff(staff);
        advance.setAdvanceDate(advDate);
        advance.setAmount(amount);
        advance.setPaymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "CASH");
        advance.setPurpose(request.getPurpose());
        advance.setMonthPeriod(month);

        long count = staffAdvanceRepository.count() + 1;
        advance.setAdvanceCode(String.format("ADV-%d-%03d", advDate.getYear(), count));

        StaffAdvance saved = staffAdvanceRepository.save(advance);

        // Auto-create matching expense voucher in expenses table
        Expense exp = new Expense();
        exp.setExpenseDate(advDate);
        exp.setCategory("STAFF_SALARY");
        exp.setTitle(String.format("Salary Advance: %s (%s)", staff.getName(), request.getPurpose() != null ? request.getPurpose() : "Advance"));
        exp.setAmount(amount);
        exp.setPaymentMode(advance.getPaymentMode());
        exp.setPaidTo(staff.getName());
        exp.setVoucherNo(advance.getAdvanceCode());
        exp.setNotes("Mid-month staff advance disbursed");
        exp.setExpenseCode(String.format("EXP-%d-%03d", advDate.getYear(), expenseRepository.count() + 1));
        expenseRepository.save(exp);

        return mapAdvanceToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<StaffAdvanceResponse> getAdvances(String monthPeriod) {
        List<StaffAdvance> list = monthPeriod != null && !monthPeriod.isBlank()
                ? staffAdvanceRepository.findByMonthPeriodAndDeletedFalseOrderByAdvanceDateDesc(monthPeriod)
                : staffAdvanceRepository.findByDeletedFalseOrderByAdvanceDateDesc();

        return list.stream().map(this::mapAdvanceToResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public SalarySettlementResponse settleSalary(SalarySettlementRequest request) {
        Staff staff = staffRepository.findById(request.getStaffId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff not found with id: " + request.getStaffId()));

        String month = request.getMonthPeriod() != null ? request.getMonthPeriod() : LocalDate.now().toString().substring(0, 7);

        // Calculate total advances in this month
        List<StaffAdvance> advances = staffAdvanceRepository.findByStaffIdAndMonthPeriodAndDeletedFalse(staff.getId(), month);
        BigDecimal totalAdvances = advances.stream()
                .map(StaffAdvance::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal salary = staff.getMonthlySalary() != null ? staff.getMonthlySalary() : BigDecimal.ZERO;
        BigDecimal netPayable = salary.subtract(totalAdvances);
        if (netPayable.compareTo(BigDecimal.ZERO) < 0) {
            netPayable = BigDecimal.ZERO;
        }

        LocalDate payoutDate = request.getPayoutDate() != null ? request.getPayoutDate() : LocalDate.now();

        StaffSettlement settlement = staffSettlementRepository
                .findByStaffIdAndMonthPeriodAndDeletedFalse(staff.getId(), month)
                .orElse(new StaffSettlement());

        settlement.setStaff(staff);
        settlement.setMonthPeriod(month);
        settlement.setMonthlySalary(salary);
        settlement.setTotalAdvances(totalAdvances);
        settlement.setNetPaidAmount(netPayable);
        settlement.setPayoutDate(payoutDate);
        settlement.setPaymentMode(request.getPaymentMode() != null ? request.getPaymentMode() : "CASH");
        settlement.setNotes(request.getNotes());

        if (settlement.getSettlementCode() == null) {
            settlement.setSettlementCode(String.format("SAL-%s-%d", month, staff.getId()));
        }

        StaffSettlement saved = staffSettlementRepository.save(settlement);

        // Auto-record final net payout into expenses
        if (netPayable.compareTo(BigDecimal.ZERO) > 0) {
            Expense exp = new Expense();
            exp.setExpenseDate(payoutDate);
            exp.setCategory("STAFF_SALARY");
            exp.setTitle(String.format("Final Salary Payout (%s): %s", month, staff.getName()));
            exp.setAmount(netPayable);
            exp.setPaymentMode(settlement.getPaymentMode());
            exp.setPaidTo(staff.getName());
            exp.setVoucherNo(settlement.getSettlementCode());
            exp.setNotes(String.format("Salary ₹%s - Advance ₹%s = Net ₹%s", salary, totalAdvances, netPayable));
            exp.setExpenseCode(String.format("EXP-%d-%03d", payoutDate.getYear(), expenseRepository.count() + 1));
            expenseRepository.save(exp);
        }

        return mapSettlementToResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalarySettlementResponse> getSettlements(String monthPeriod) {
        List<StaffSettlement> list = monthPeriod != null && !monthPeriod.isBlank()
                ? staffSettlementRepository.findByMonthPeriodAndDeletedFalse(monthPeriod)
                : staffSettlementRepository.findByDeletedFalseOrderByPayoutDateDesc();

        return list.stream().map(this::mapSettlementToResponse).collect(Collectors.toList());
    }

    private void populateStaff(Staff staff, CreateStaffRequest request) {
        staff.setName(request.getName());
        staff.setPhone(request.getPhone());
        staff.setRole(request.getRole() != null ? request.getRole() : "Counter Salesman");
        staff.setMonthlySalary(request.getMonthlySalary() != null ? request.getMonthlySalary() : BigDecimal.ZERO);
        staff.setStatus(request.getStatus() != null ? request.getStatus() : "WORKING");
        staff.setJoinedDate(request.getJoinedDate() != null ? request.getJoinedDate() : LocalDate.now());
        staff.setLeftDate(request.getLeftDate());
        staff.setAddress(request.getAddress());
    }

    private StaffResponse mapStaffToResponse(Staff staff) {
        return StaffResponse.builder()
                .id(staff.getId())
                .staffCode(staff.getStaffCode())
                .name(staff.getName())
                .phone(staff.getPhone())
                .role(staff.getRole())
                .monthlySalary(staff.getMonthlySalary())
                .status(staff.getStatus())
                .joinedDate(staff.getJoinedDate())
                .leftDate(staff.getLeftDate())
                .address(staff.getAddress())
                .createdAt(staff.getCreatedAt())
                .build();
    }

    private StaffAdvanceResponse mapAdvanceToResponse(StaffAdvance advance) {
        return StaffAdvanceResponse.builder()
                .id(advance.getId())
                .advanceCode(advance.getAdvanceCode())
                .staffId(advance.getStaff().getId())
                .staffName(advance.getStaff().getName())
                .advanceDate(advance.getAdvanceDate())
                .amount(advance.getAmount())
                .paymentMode(advance.getPaymentMode())
                .purpose(advance.getPurpose())
                .monthPeriod(advance.getMonthPeriod())
                .createdAt(advance.getCreatedAt())
                .build();
    }

    private SalarySettlementResponse mapSettlementToResponse(StaffSettlement settlement) {
        return SalarySettlementResponse.builder()
                .id(settlement.getId())
                .settlementCode(settlement.getSettlementCode())
                .staffId(settlement.getStaff().getId())
                .staffName(settlement.getStaff().getName())
                .monthPeriod(settlement.getMonthPeriod())
                .monthlySalary(settlement.getMonthlySalary())
                .totalAdvances(settlement.getTotalAdvances())
                .netPaidAmount(settlement.getNetPaidAmount())
                .payoutDate(settlement.getPayoutDate())
                .paymentMode(settlement.getPaymentMode())
                .notes(settlement.getNotes())
                .createdAt(settlement.getCreatedAt())
                .build();
    }
}
