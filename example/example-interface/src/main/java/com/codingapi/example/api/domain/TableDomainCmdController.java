package com.codingapi.example.api.domain;

import com.codingapi.example.app.cmd.domain.pojo.TableCmd;
import com.codingapi.example.app.cmd.domain.pojo.UserCmd;
import com.codingapi.example.app.cmd.domain.router.TableRouter;
import com.codingapi.example.app.cmd.domain.router.UserRouter;
import com.codingapi.springboot.framework.dto.request.IdRequest;
import com.codingapi.springboot.framework.dto.response.Response;
import lombok.AllArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/cmd/table")
@AllArgsConstructor
public class TableDomainCmdController {

    private final TableRouter tableRouter;

    @PostMapping("/create")
    public Response save(@RequestBody TableCmd.CreateRequest request) throws ClassNotFoundException {
        tableRouter.createTable(request);
        return Response.buildSuccess();
    }


}
