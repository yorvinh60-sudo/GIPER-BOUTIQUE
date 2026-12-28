# Giper Boutique — Arquitectura Modular

Tienda online, generador de códigos de barras `CODE128` y panel de administración para **Giper Boutique (Tarapoto)**.

## Estructura de carpetas

```text
giper_boutique/
├── .gitignore
├── package.json
├── README.md
├── data/
│   └── admin-auth.json                  # Credenciales admin cifradas (auto-generado)
├── src/
│   └── server/
│       ├── index.js                     # Arranque del servidor HTTP
│       ├── app.js                       # Dispatcher (API vs estáticos)
│       ├── config.js                    # Configuración y variables de entorno
│       ├── services/
│       │   └── auth.service.js          # Hash scrypt, sesiones en memoria y rate-limit
│       ├── routes/
│       │   └── admin.routes.js          # Endpoints /api/admin/*
│       └── middleware/
│           └── static.handler.js        # Servicio seguro desde public/
├── public/
│   ├── index.html                       # Shell HTML limpio (sin handlers inline)
│   ├── assets/images/                   # Recursos gráficos locales
│   ├── css/styles.css                   # Estilos custom, modo móvil y @media print
│   └── js/
│       ├── main.js                      # Punto de entrada ES Module
│       ├── config/                      # Tailwind config y datos iniciales
│       ├── core/                        # Estado, storage, DOM/XSS, formatters, barcode
│       ├── services/                    # Clientes HTTP (auth), poster Canvas y WhatsApp
│       └── features/                    # Módulos por dominio (store, cart, barcodes, admin, auth)
└── tests/
    ├── server.auth.test.js              # Pruebas del backend y seguridad
    └── client.core.test.js              # Pruebas unitarias de utilidades y dominio
```

## Comandos

```powershell
# Levantar servidor en http://localhost:5500
npm start

# Ejecutar suite de pruebas automatizadas
npm test
```

## Acceso de Administrador

Las vistas **Códigos de Barras** y **Administrar** están ocultas para los clientes y protegidas por sesión en `src/server/`:

- **Usuario inicial:** `admin` (o variable `ADMIN_USER`)
- **Contraseña inicial:** `giper2026` (o variable `ADMIN_PASS`)
- Ingresa desde **🔒 Admin** (o visitando `/#admin`) y cambia las credenciales en **Administrar → Tienda y API → 🔐 Seguridad y Acceso de Administrador**.
