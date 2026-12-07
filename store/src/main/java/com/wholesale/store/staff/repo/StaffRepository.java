package com.wholesale.store.staff.repo;

import com.wholesale.store.staff.entity.Staff;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StaffRepository extends JpaRepository<Staff, Integer> {

    List<Staff> findByDeletedFalseOrderByNameAsc();

    Page<Staff> findByDeletedFalseOrderByNameAsc(Pageable pageable);

    List<Staff> findByStatusAndDeletedFalseOrderByNameAsc(String status);
}
