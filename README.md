# Evolui

App para registar treinos de ginásio e partilhá-los com amigos. Projeto final do curso no ISTEC.

Cada pessoa cria as suas rotinas, faz o treino na app (séries, pesos e tempo de descanso) e no fim publica-o no feed, onde os amigos podem gostar e comentar.

<p align="center">
  <img src="media/demo.gif" alt="Demonstração da app" width="300">
</p>

<p align="center"><a href="media/demo.mp4">Ver o vídeo em MP4</a></p>

## Funcionalidades

- Registo e login com JWT
- Criar e editar rotinas de treino
- Treino em tempo real, com temporizador de descanso e os pesos da última vez
- Histórico de cada exercício e gráfico das últimas 12 semanas
- Feed com gostos, comentários e fotos
- Seguir pessoas e conta privada
- Modo escuro

## Tecnologias

| Parte         | Tecnologias                                           |
| ------------- | ----------------------------------------------------- |
| App           | TypeScript, React Native (Expo), NativeWind, Zustand  |
| API           | Java, Spring Boot, Spring Security (JWT), JPA, Flyway |
| Base de dados | PostgreSQL em Docker                                  |

## Como correr

Precisas de Docker, Java 25, Node.js e da app **Expo Go** no telemóvel.

```bash
# 1. Base de dados
cd database
docker compose up -d

# 2. API (http://localhost:8080)
cd ../backend
./mvnw spring-boot:run        # Windows: .\mvnw.cmd spring-boot:run

# 3. App (noutro terminal, a partir da raiz do projeto)
cd client
npm install
npx expo start
```

Lê o QR code com o Expo Go ou carrega em `w` para abrir no browser.

**Conta de demo:** `demo` / `demo1234`

A documentação da API (Swagger) fica em http://localhost:8080/swagger-ui.html. Mais detalhes em [`backend/README.md`](backend/README.md) e [`client/README.md`](client/README.md).
