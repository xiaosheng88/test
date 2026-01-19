package com.codingapi.example.app.cmd.domain.utils;

import lombok.Getter;

import java.util.HashMap;
import java.util.Map;

/**
 * 数据库类型与Java类型映射
 */
@Getter
public enum JavaTypeMapping {
    
    // 字符串类型
    VARCHAR("VARCHAR", "String", "java.lang.String"),
    CHAR("CHAR", "String", "java.lang.String"),
    TEXT("TEXT", "String", "java.lang.String"),
    LONGTEXT("LONGTEXT", "String", "java.lang.String"),
    
    // 整数类型
    TINYINT("TINYINT", "Integer", "java.lang.Integer"),
    SMALLINT("SMALLINT", "Integer", "java.lang.Integer"),
    MEDIUMINT("MEDIUMINT", "Integer", "java.lang.Integer"),
    INT("INT", "Integer", "java.lang.Integer"),
    INTEGER("INTEGER", "Integer", "java.lang.Integer"),
    BIGINT("BIGINT", "Long", "java.lang.Long"),
    
    // 浮点类型
    FLOAT("FLOAT", "Float", "java.lang.Float"),
    DOUBLE("DOUBLE", "Double", "java.lang.Double"),
    DECIMAL("DECIMAL", "BigDecimal", "java.math.BigDecimal"),
    NUMERIC("NUMERIC", "BigDecimal", "java.math.BigDecimal"),
    
    // 布尔类型
    BOOLEAN("BOOLEAN", "Boolean", "java.lang.Boolean"),
    BIT("BIT", "Boolean", "java.lang.Boolean"),
    
    // 日期时间类型
    DATE("DATE", "LocalDate", "java.time.LocalDate"),
    TIME("TIME", "LocalTime", "java.time.LocalTime"),
    DATETIME("DATETIME", "LocalDateTime", "java.time.LocalDateTime"),
    TIMESTAMP("TIMESTAMP", "LocalDateTime", "java.time.LocalDateTime"),
    YEAR("YEAR", "Integer", "java.lang.Integer"),
    
    // JSON类型
    JSON("JSON", "String", "java.lang.String");
    
    private final String dbType;
    
    private final String javaSimpleType;
    
    private final String javaFullType;
    
    JavaTypeMapping(String dbType, String javaSimpleType, String javaFullType) {
        this.dbType = dbType;
        this.javaSimpleType = javaSimpleType;
        this.javaFullType = javaFullType;
    }
    
    private static final Map<String, JavaTypeMapping> DB_TYPE_MAP = new HashMap<>();
    
    static {
        for (JavaTypeMapping mapping : values()) {
            DB_TYPE_MAP.put(mapping.dbType.toUpperCase(), mapping);
        }
    }
    
    /**
     * 根据数据库类型获取Java类型映射
     */
    public static JavaTypeMapping getByDbType(String dbType) {
        if (dbType == null) {
            return null;
        }
        
        // 处理带括号的类型，如 VARCHAR(255) -> VARCHAR
        String cleanType = dbType.split("\\s*\\(\\s*")[0].toUpperCase();
        return DB_TYPE_MAP.get(cleanType);
    }
    
    /**
     * 获取Java简单类型
     */
    public static String getJavaSimpleType(String dbType) {
        JavaTypeMapping mapping = getByDbType(dbType);
        return mapping != null ? mapping.getJavaSimpleType() : "String";
    }
    
    /**
     * 获取Java完整类型
     */
    public static String getJavaFullType(String dbType) {
        JavaTypeMapping mapping = getByDbType(dbType);
        return mapping != null ? mapping.getJavaFullType() : "java.lang.String";
    }
    
    /**
     * 是否为数字类型
     */
    public static boolean isNumericType(String dbType) {
        String[] numericTypes = {"TINYINT", "SMALLINT", "MEDIUMINT", "INT", "INTEGER", "BIGINT", 
                                 "FLOAT", "DOUBLE", "DECIMAL", "NUMERIC"};
        String cleanType = dbType.split("\\s*\\(\\s*")[0].toUpperCase();
        for (String type : numericTypes) {
            if (type.equals(cleanType)) {
                return true;
            }
        }
        return false;
    }
    
    /**
     * 是否为日期时间类型
     */
    public static boolean isDateTimeType(String dbType) {
        String[] dateTimeTypes = {"DATE", "TIME", "DATETIME", "TIMESTAMP", "YEAR"};
        String cleanType = dbType.split("\\s*\\(\\s*")[0].toUpperCase();
        for (String type : dateTimeTypes) {
            if (type.equals(cleanType)) {
                return true;
            }
        }
        return false;
    }
}