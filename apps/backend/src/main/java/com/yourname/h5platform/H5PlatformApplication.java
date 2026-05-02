package com.yourname.h5platform;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@MapperScan("com.yourname.h5platform.mapper")
@SpringBootApplication
public class H5PlatformApplication {
    public static void main(String[] args) {
        SpringApplication.run(H5PlatformApplication.class, args);
    }
}
