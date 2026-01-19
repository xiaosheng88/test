package com.codingapi.example.app.cmd.domain.router;

import cn.hutool.core.util.StrUtil;
import com.codingapi.dbstream.DBStreamContext;
import com.codingapi.dbstream.event.DBEvent;
import com.codingapi.dbstream.event.DBEventPusher;
import com.codingapi.dbstream.query.JdbcQuery;
import com.codingapi.dbstream.scanner.DBMetaData;
import com.codingapi.example.app.cmd.domain.pojo.TableCmd;
import com.codingapi.example.app.cmd.domain.utils.JavaTypeMapping;
import com.codingapi.example.domain.table.service.TableService;
import com.codingapi.springboot.fast.generator.DynamicTableGenerator;
import com.codingapi.springboot.fast.metadata.TableEntityMetadata;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.GenerationType;
import lombok.AllArgsConstructor;
import org.hibernate.cfg.AvailableSettings;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@AllArgsConstructor
public class TableRouter {

    private final TableService tableService;

    @Autowired
    private EntityManagerFactory entityManagerFactory;

    @Autowired
    private Environment environment;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public void createTable(TableCmd.CreateRequest request) throws ClassNotFoundException {

        String tableName = request.getTableName();
//        tableName = "D_PER_USER";
        String className = StrUtil.upperFirst(StrUtil.toCamelCase(tableName));

        List<TableCmd.TableColumn> columns = request.getColumns();

        String dialect = entityManagerFactory.getProperties().get(AvailableSettings.DIALECT).toString();
        String jdbcUrl = environment.getProperty("spring.datasource.url");
        String username = environment.getProperty("spring.datasource.username");
        String password = environment.getProperty("spring.datasource.password");

        DynamicTableGenerator dynamicTableGenerator = new DynamicTableGenerator(Class.forName(dialect), jdbcUrl, username, password);

        TableEntityMetadata tableEntityMetadata = new TableEntityMetadata("com.codingapi.example.app.cmd.domain.entity." + className);
        tableEntityMetadata.setTable(tableName);


        for (TableCmd.TableColumn column : columns) {
            String javaFullType = JavaTypeMapping.getJavaFullType(column.getColumnType());
            Class<?> javaType = Class.forName(javaFullType);
            if (Boolean.TRUE.equals(column.getIsPrimaryKey())) {
                tableEntityMetadata.addPrimaryKeyColumn(javaType, column.getColumnName(), GenerationType.IDENTITY, column.getComment());
            } else {
                tableEntityMetadata.addColumn(javaType, column.getColumnName(), column.getComment());
            }
        }

        Class<?> entityClass = tableEntityMetadata.buildClass();

        dynamicTableGenerator.generateDropTableDDL(entityClass,true);

        // 创建表
        String sql = dynamicTableGenerator.generateMigratorTableDDL(entityClass, true);
        System.out.println(sql);

    }

    private void test() {
        DBStreamContext.getInstance().cleanEventPushers();
        DBStreamContext.getInstance().addEventPusher(new DBEventPusher() {
            @Override
            public void push(JdbcQuery jdbcQuery, List<DBEvent> events) {
                for (DBEvent event:events){
//                    assertTrue(event.isInsert());
//                    assertTrue(event.hasPrimaryKeys());
                }
            }
        });
    }
}
