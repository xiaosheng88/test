package com.codingapi.example.app.cmd.domain.pojo;

import com.codingapi.example.domain.user.entity.UserMetric;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * TableCmd
 *
 * @author shengxiaolong
 * @since 2026/1/15
 **/
public class TableCmd {

    @Setter
    @Getter
    public static class CreateRequest {
        private String tableName;
        private List<TableColumn> columns;
    }

    @Setter
    @Getter
    public static class TableColumn {
        private String columnName;
        private String columnType;
        private Boolean isPrimaryKey;
        private String comment;
    }
}
