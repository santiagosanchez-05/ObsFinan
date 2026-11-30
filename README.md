# Observatorio de Bienestar Financiero Univalle

Proyecto de Sistemas III · Univalle · Gestión II-2026 · Docente: Gastón Silva Sánchez

Plataforma web para capturar, aprobar, calcular y publicar los indicadores del Observatorio:

- **ICA** (Índice de Capacidad de Ahorro): encuesta de 32 preguntas en cinco dimensiones, por comuna, sede y trimestre.
- **SPE** (Sector Privado Exportador): encuesta a empresas con los índices IEE, ICE, IIE e ICIE.

| Recurso | Enlace |
|---|---|
| Producción | https://bienestar-financiero.onrender.com |
| Salud de la API | https://bienestar-financiero.onrender.com/api/health |
| Manual técnico | [docs/Manual_Tecnico.pdf](docs/Manual_Tecnico.pdf) · [docs/Manual_Tecnico.docx](docs/Manual_Tecnico.docx) |
| Video demostrativo | [ObservatorioFinancieroVideo.mp4 (SharePoint Univalle)](https://univalleedu.sharepoint.com/:v:/r/sites/PR-III-2-2026grupoB-observatoriodebienestarfinanciero/_layouts/15/stream.aspx?id=%2Fsites%2FPR-III-2-2026grupoB-observatoriodebienestarfinanciero%2FShared%20Documents%2FObservatorioFinancieroVideo.mp4&nav=eyJyZWZlcnJhbEluZm8iOnsicmVmZXJyYWxBcHAiOiJTdHJlYW1XZWJBcHAiLCJyZWZlcnJhbFZpZXciOiJTaGFyZURpYWxvZy1MaW5rIiwicmVmZXJyYWxBcHBQbGF0Zm9ybSI6IldlYiIsInJlZmVycmFsTW9kZSI6InZpZXcifX0%3D&share=cQr-ABy4xJq0Tbl_pprcplzjEgUBaVxlxVIqqUtTkE0QPaJ8jQ) |

> La primera carga en producción puede tardar unos 30 segundos: el plan gratuito de Render suspende el servicio tras 15 minutos sin tráfico.

## Equipo

| Integrante | Rol | Usuario Git / Rama |
|---|---|---|
| Antonio Santiago Sánchez Angulo | QA | `santiagosanchez-05` / `Santiago_Sanchez` |
| Monserrat Salazar Moring | DB Master | `smm222-cyber` / `Monserrat_Salazar` |
| Liz Gabriela Candia Escobar | Git Master | `candiali` / `Liz_Candia` |
| Kevin Eduardo Alanes Ortega | QA | `kevin_alanes` / `Kevin_Alanes` |
| Kevin Danny Prieto De La Zerda | Developer | `Kevin-Prieto15` / `Kevin_Prieto` |

Flujo de ramas: rama de cada integrante → `Dev` (integración) → `main` (versión final estable).

## Arquitectura

Cliente-servidor, monolito modular:

- **Frontend**: SPA en React 19 + Vite 8 + Tailwind 4, React Router 7 (rutas por rol), TanStack React Query, React Hook Form + Zod y Recharts.
- **Backend**: API REST en Express 5 (Node.js 20). Cada módulo de `backend/src/modules/<módulo>` se monta solo en `/api/<módulo>` (`backend/src/config/loadRoutes.js`). Flujo: routes → middlewares (`requireAuth`, `requireRole`, sede) → controller → validación Zod → service → mysql2.
- **Base de datos**: MariaDB 11.4 en AlwaysData (BD `observatoriofinanciero_v1`, 15 tablas, 28 llaves foráneas).
- **Correo**: Nodemailer con Gmail SMTP.
- **Producción**: un solo Web Service de Render. Express sirve la API y el frontend compilado (`frontend/dist`) en el mismo dominio con HTTPS.

![Arquitectura](docs/img/arquitectura.png)

Diagrama entidad-relación: [docs/img/der.png](docs/img/der.png)

## Credenciales de prueba

Contraseña de las tres cuentas: `Univalle1`

| Rol | Correo | Alcance |
|---|---|---|
| Superadministrador | `santiagsanchez05@gmail.com` | Acceso total: usuarios, eventos, convocatorias, ICA y SPE |
| Administrador (sede Cochabamba) | `saa0035135@est.univalle.edu` | Eventos, convocatorias, encuestadores y aprobación ICA de su sede |
| Encuestador | `lore.san.89@gmail.com` | Mis eventos, captura de encuestas ICA y SPE |
| Visitante | sin cuenta | Dashboards públicos, eventos, convocatorias y postulación |

Las credenciales de la base de datos, del correo y del panel de hosting están en la sección 9.3 del manual técnico y en `backend/.env`.

## Instalación local (sin Docker)

Requisitos: Node.js 20+, npm 10+ y Git.

```bash
git clone https://github.com/CB-PROYECTO-SISTEMAS-2026/PR3B-observatorio-de-bienestar-financiero-GSILVAS.git
cd PR3B-observatorio-de-bienestar-financiero-GSILVAS
npm install
npm install --prefix backend
npm install --prefix frontend
npm run dev
```

- Backend: http://localhost:3000 (salud: `/api/health`)
- Frontend: http://localhost:5173 (Vite redirige `/api` al backend; el frontend no necesita `.env`)

El archivo `backend/.env` se versiona a propósito (entorno compartido del equipo) y apunta a la BD remota de AlwaysData. Para usar otra BD, crea la base `observatoriofinanciero_v1`, ejecuta los scripts y ajusta `backend/.env` (plantilla en `backend/.env.example`):

```bash
mysql -u root -p observatoriofinanciero_v1 < database/schema.sql
mysql -u root -p observatoriofinanciero_v1 < database/seed.sql
```

Pruebas (Jest en el backend y Vitest en el frontend):

```bash
npm test
```

## Docker

Dos contenedores en la red `bienestar_network`: `bienestar_backend` (node:20-slim, puerto 3000) y `bienestar_frontend` (Nginx, puerto 80, redirige `/api/` al backend). La base de datos no va en un contenedor: se usa la MariaDB remota de AlwaysData.

```bash
docker compose up --build -d     # construir y levantar
docker compose ps                # estado
docker compose logs -f backend   # logs
docker compose down              # detener
```

Abrir http://localhost. La API responde en http://localhost:3000/api/health.

## Despliegue (Render)

Configurado en [`render.yaml`](render.yaml):

1. Render → New → Blueprint (o Web Service) conectado a este repositorio, rama `main`.
2. Build: `npm run render-build` (instala y compila el frontend e instala el backend sin dependencias de desarrollo).
3. Start: `npm run render-start`.
4. Variables de entorno: `NODE_VERSION=20`, `NODE_ENV=production`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `JWT_SECRET`, `MAIL_USER`, `MAIL_PASSWORD` y `FRONTEND_URL=https://bienestar-financiero.onrender.com`.
5. Health check: `/api/health`. Cada push a `main` vuelve a desplegar.

## Estructura del repositorio

| Ruta | Contenido |
|---|---|
| `backend/src/modules/` | Módulos de la API: auth, users, sedes, events, convocatorias, encuestas, ica, spe, contacto, notificaciones |
| `backend/src/middlewares/` | `requireAuth`, `requireRole` y middlewares comunes |
| `frontend/src/views/<módulo>/` | Páginas y rutas de cada módulo |
| `frontend/src/shared/` | Layout, navegación, `ProtectedRoute` y `RoleGate` |
| `database/` | `schema.sql` (estructura) y `seed.sql` (datos de ejemplo) |
| `docs/` | Manual técnico (PDF y DOCX) y diagramas |
| `releases/` | Build de producción del frontend |
| `.github/workflows/ci.yml` | Integración continua: pruebas y build en cada push a `Dev` y `main` |
