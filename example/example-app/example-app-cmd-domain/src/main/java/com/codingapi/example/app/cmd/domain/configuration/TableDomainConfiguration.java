package com.codingapi.example.app.cmd.domain.configuration;

import com.codingapi.example.domain.table.repository.TableRepository;
import com.codingapi.example.domain.table.service.TableService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TableDomainConfiguration {

    @Bean
    public TableService tableService(TableRepository tableRepository){
        return new TableService(tableRepository);
    }

}
