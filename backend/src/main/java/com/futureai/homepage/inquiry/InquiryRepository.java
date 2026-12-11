package com.futureai.homepage.inquiry;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface InquiryRepository extends JpaRepository<Inquiry, Long>, JpaSpecificationExecutor<Inquiry> {

    /** 보관 기간이 지난 문의를 지운다. created_at 인덱스를 쓴다. */
    @Modifying
    @Query("DELETE FROM Inquiry i WHERE i.createdAt < :cutoff")
    int deleteCreatedBefore(@Param("cutoff") Instant cutoff);

    long countByStatus(Inquiry.Status status);

    long countByNotifyStatus(Inquiry.NotifyStatus notifyStatus);
}
