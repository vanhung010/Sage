package com.sagares.saga_res_api.restaurant.repository;

import com.sagares.saga_res_api.restaurant.entity.BusinessConfig;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface BusinessConfigRepository
        extends JpaRepository<BusinessConfig, String> {

    /**
     * Khóa các cấu hình nghiệp vụ trước khi cập nhật.
     *
     * Các transaction lấy khóa theo cùng thứ tự configKey.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        select c
        from BusinessConfig c
        where c.configKey in :keys
        order by c.configKey
        """)
    List<BusinessConfig> lockSettings(
            @Param("keys") Collection<String> keys
    );
}