package org.example.msauthentication.feign;

import org.example.msauthentication.dto.request.RegisterRequest;
import org.example.msauthentication.dto.response.UserLoginInfo;
import org.example.msauthentication.dto.response.UserResetPasswordInfo;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "user-client", url = "http://localhost:8080")
public interface UserClient {

    @GetMapping("/users/exists")
    boolean existsByEmail(@RequestParam String email);

    @PostMapping("/users/save")
    void saved(@RequestBody RegisterRequest user);

    @GetMapping("/users/login-info")
    UserLoginInfo getUserForLogin(@RequestParam("email") String email);

    @GetMapping("/users/reset-info")
    UserResetPasswordInfo getUserForResetPassword(@RequestParam String email);

    @PutMapping("/users/update-password")
    void updatePassword(@RequestParam("email") String email, @RequestParam("newPassword") String newPassword);
}
