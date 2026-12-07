package com.wholesale.store.staff.repo;

import com.wholesale.store.staff.entity.StaffSettlement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface StaffSettlementRepository extends JpaRepository<StaffSettlement, Integer> {

    List<StaffSettlement> findByDeletedFalseOrderByPayoutDateDesc();

    List<StaffSettlement> findByMonthPeriodAndDeletedFalse(String monthPeriod);

    Optional<StaffSettlement> findByStaffIdAndMonthPeriodAndDeletedFalse(Integer staffId, String monthPeriod);
}
