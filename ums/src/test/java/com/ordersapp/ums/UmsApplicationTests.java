package com.ordersapp.ums;

import com.ordersapp.ums.shared.config.PostgresTestcontainersConfig;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(PostgresTestcontainersConfig.class)
class UmsApplicationTests {

	@Test
	void contextLoads() {
	}

}
