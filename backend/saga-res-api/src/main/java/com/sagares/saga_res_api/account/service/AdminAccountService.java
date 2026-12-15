package com.sagares.saga_res_api.account.service;

import com.sagares.saga_res_api.account.dto.AccountAdminResponse;
import com.sagares.saga_res_api.account.entity.Account;
import com.sagares.saga_res_api.account.entity.AccountRole;
import com.sagares.saga_res_api.account.repository.AccountRepository;
import com.sagares.saga_res_api.common.dto.PageResponse;
import com.sagares.saga_res_api.common.exception.BusinessException;

import jakarta.persistence.criteria.Predicate;

import lombok.RequiredArgsConstructor;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Locale;

import static org.springframework.http.HttpStatus.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AdminAccountService {

    private final AccountRepository accounts;

    /**
     * Danh sách tài khoản.
     * Hỗ trợ tìm kiếm, lọc và phân trang.
     */
    public PageResponse<AccountAdminResponse> list(
            String search,
            AccountRole role,
            Boolean locked,
            int page,
            int size
    ) {

        // Kiểm tra tham số phân trang.
        if (page < 0 || size < 1 || size > 100 || (long) page * size > Integer.MAX_VALUE) {

            throw new BusinessException(
                    BAD_REQUEST,
                    "INVALID_PAGE",
                    "Trang phải từ 0, kích thước từ 1 đến 100 "
                            + "và vị trí bắt đầu hợp lệ"
            );
        }

        // Chuẩn hóa từ khóa tìm kiếm.
        String key = search == null ? "" : search.strip().toLowerCase(Locale.ROOT);

        Specification<Account> filter = (root, query, cb) -> {

            var filters = new ArrayList<Predicate>();

            // Tìm theo họ tên, email hoặc số điện thoại.
            if (!key.isBlank()) {

                filters.add(
                        cb.or(
                                cb.gt(
                                        cb.locate(
                                                cb.lower(root.get("fullName")),
                                                key
                                        ),
                                        0
                                ),

                                cb.gt(
                                        cb.locate(
                                                cb.lower(root.get("email")),
                                                key
                                        ),
                                        0
                                ),

                                cb.gt(
                                        cb.locate(
                                                root.get("phone"),
                                                key
                                        ),
                                        0
                                )
                        )
                );
            }

            // Lọc theo vai trò.
            if (role != null) {
                filters.add(
                        cb.equal(root.get("role"), role)
                );
            }

            // Lọc theo trạng thái khóa.
            if (locked != null) {
                filters.add(
                        cb.equal(root.get("locked"), locked)
                );
            }

            // Kết hợp tất cả điều kiện bằng AND.
            return cb.and(
                    filters.toArray(Predicate[]::new)
            );
        };

        // Tài khoản mới tạo hiển thị trước.
        var sort = Sort.by(
                Sort.Direction.DESC,
                "createdAt",
                "id"
        );

        var result = accounts.findAll(
                filter,
                PageRequest.of(page, size, sort)
        );

        return PageResponse.from(
                result.map(AccountAdminResponse::from)
        );
    }

    /**
     * Lấy thông tin chi tiết tài khoản.
     */
    public AccountAdminResponse detail(Long id) {

        return accounts.findById(id)
                .map(AccountAdminResponse::from)
                .orElseThrow(this::notFound);
    }

    /**
     * Thay đổi vai trò tài khoản.
     */
    @Transactional
    public AccountAdminResponse changeRole(
            Long id,
            AccountRole role,
            Long actorId
    ) {


        if (id.equals(actorId)
                && role != AccountRole.ADMIN) {

            throw new BusinessException(
                    CONFLICT,
                    "SELF_DEMOTION",
                    "Bạn không thể tự hạ quyền quản trị"
            );
        }

        Account target = lockForUpdate(id, actorId);

        target.setRole(role);

        return AccountAdminResponse.from(target);
    }

    /**
     * Khóa hoặc mở khóa tài khoản.
     */
    @Transactional
    public AccountAdminResponse setLocked(
            Long id,
            boolean locked,
            Long actorId
    ) {


        if (id.equals(actorId) && locked) {

            throw new BusinessException(
                    CONFLICT,
                    "SELF_LOCK",
                    "Bạn không thể tự khóa tài khoản"
            );
        }

        Account target = lockForUpdate(id, actorId);

        target.setLocked(locked);

        return AccountAdminResponse.from(target);
    }

    private Account lockForUpdate(
            Long id,
            Long actorId
    ) {

        Account first = loadForUpdate(
                Math.min(id, actorId)
        );

        Account second = id.equals(actorId)
                ? first
                : loadForUpdate(Math.max(id, actorId));

        Account actor = actorId < id
                ? first
                : second;

        // Kiểm tra lại quyền sau khi đã lấy khóa.
        if (actor.isLocked()
                || actor.getRole() != AccountRole.ADMIN) {

            throw new BusinessException(
                    FORBIDDEN,
                    "ADMIN_ACCESS_REVOKED",
                    "Bạn không còn quyền quản lý tài khoản"
            );
        }

        return id < actorId
                ? first
                : second;
    }

    /**
     * Tìm tài khoản và khóa bản ghi trong transaction.
     */
    private Account loadForUpdate(Long id) {

        return accounts.findByIdForUpdate(id)
                .orElseThrow(this::notFound);
    }

    private BusinessException notFound() {

        return new BusinessException(
                NOT_FOUND,
                "ACCOUNT_NOT_FOUND",
                "Không tìm thấy tài khoản"
        );
    }
}