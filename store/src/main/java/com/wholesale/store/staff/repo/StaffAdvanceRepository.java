package com.wholesale.store.staff.repo;

import com.wholesale.store.staff.entity.StaffAdvance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffAdvanceRepository extends JpaRepository<StaffAdvance, Integer> {

    List<StaffAdvance> findByDeletedFalseOrderByAdvanceDateDesc();

    List<StaffAdvance> findByMonthPeriodAndDeletedFalseOrderByAdvanceDateDesc(String monthPeriod);

    List<StaffAdvance> findByStaffIdAndMonthPeriodAndDeletedFalse(Integer staffId, String monthPeriod);

    List<StaffAdvance> findByStaffIdAndDeletedFalseOrderByAdvanceDateDesc(Integer staffId);
}
