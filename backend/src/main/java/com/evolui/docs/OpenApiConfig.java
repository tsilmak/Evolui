package com.evolui.docs;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;

@Configuration
public class OpenApiConfig {

	private static final String JWT = "jwt";

	@Bean
	OpenAPI openApi() {
		return new OpenAPI()
			.info(new Info()
				.title("API Evolui")
				.version("1.0")
				.description("Faz login em POST /auth/login, copia o accessToken e cola-o em Authorize."))
			.components(new Components().addSecuritySchemes(JWT,
				new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
			.addSecurityItem(new SecurityRequirement().addList(JWT));
	}

}
