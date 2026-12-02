# Backend

API REST em Spring Boot (Java 25) com PostgreSQL.

## Correr

```bash
cd database
docker compose up -d

cd ../backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run
```

A API fica em http://localhost:8080. No primeiro arranque o Flyway cria as tabelas e o catálogo de exercícios.

Para ver e testar os endpoints, abre o Swagger em http://localhost:8080/swagger-ui.html. Faz login em `POST /auth/login`, copia o `accessToken` e cola-o em **Authorize**.

## Testes

```bash
./mvnw test
```

Os testes precisam da base de dados a correr.

## Organização

Um pacote por área: `auth`, `user`, `routine`, `workout`, `post`, `exercise` e `upload`. Cada um tem:

- **Controller**: recebe os pedidos HTTP
- **Service**: regras e permissões
- **Repository**: acesso à base de dados

## Autenticação

O login devolve um access token (JWT, 15 minutos) e um refresh token (30 dias). Quando o access token expira, a app pede um novo em `POST /auth/refresh`. As passwords são guardadas com bcrypt.

## Configuração

Os valores por defeito servem para desenvolvimento. Para mudar algum, copia `.env.example` para `.env`. As variáveis principais são `DB_PASSWORD`, `JWT_SECRET` e `DEMO_DATA`. Se mudares `DB_PASSWORD`, põe a mesma em `POSTGRES_PASSWORD` no `database/.env` antes de criar a base de dados.
