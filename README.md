# Mundial FIFA 2026 — Backend MongoDB + sincronización en vivo

Este proyecto sirve la página web y guarda los marcadores en **MongoDB Atlas**.
Cuando un compañero cambia un resultado desde su laptop, tu página lo muestra en
unos 3 segundos gracias a un sondeo (polling) contra el servidor.

Todo vive en **una sola URL** (el servidor Express sirve la página *y* la API),
así que no hay problemas de CORS ni configuraciones raras.

```
proyecto-mundial/
├── server.js          → backend Express + conexión a MongoDB
├── package.json       → dependencias y script de arranque
├── .env.example       → plantilla para tu cadena de conexión
├── .gitignore
└── public/
    └── index.html     → tu página (ya conectada a la API)
```

---

## Cómo se sincroniza (en corto)

- En Mongo se guarda **un solo documento** con el estado del torneo: los marcadores
  de grupos, dieciseisavos, octavos, cuartos y semifinales. Lo demás (tablas,
  cruces, ganadores) tu página lo calcula sola.
- Cada vez que alguien guarda un cambio, el servidor sube un número de **revisión (`rev`)**.
- Cada laptop pregunta al servidor cada 3 s: si la revisión es más nueva y la hizo
  **otra** persona, adopta el cambio y vuelve a dibujar el cuadro.
- Si no hay servidor (o no hay internet), la página sigue funcionando en **modo local**
  con los resultados reales; solo que no se comparte.

---

## Parte 1 — Base de datos en MongoDB Atlas (gratis)

1. Entra a <https://www.mongodb.com/atlas> y crea una cuenta.
2. Crea un **cluster gratuito** (opción M0 / Free).
3. En **Database Access**, crea un usuario con contraseña (anótala).
4. En **Network Access**, agrega la IP `0.0.0.0/0` (permite el acceso desde Render).
5. En **Database → Connect → Drivers**, copia la cadena de conexión. Se ve así:

   ```
   mongodb+srv://USUARIO:CONTRASENA@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

   Reemplaza `USUARIO` y `CONTRASENA` por los que creaste.

---

## Parte 2 — Subir el código a GitHub

1. Crea un repositorio nuevo en GitHub.
2. Sube esta carpeta completa **excepto** `node_modules` y `.env`
   (el `.gitignore` ya los excluye).

---

## Parte 3 — Desplegar en Render (gratis)

1. Entra a <https://render.com> y regístrate (puedes usar tu cuenta de GitHub).
2. **New → Web Service** y elige tu repositorio.
3. Configura:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. En **Environment → Add Environment Variable**, agrega:
   - **Key:** `MONGODB_URI`
   - **Value:** tu cadena de conexión de Atlas (la de la Parte 1).
5. Da **Create Web Service** y espera a que termine el despliegue.
6. Render te dará una URL como `https://mundial-2026.onrender.com`.
   **Esa es la liga que compartes con tus compañeros.**

> Nota: en el plan gratis, Render "duerme" el servidor tras un rato sin uso.
> La primera visita del día puede tardar ~30 s en despertar; después va normal.
> Ábrelo un par de minutos antes de tu presentación.

---

## Probar en tu compu antes de subir (opcional)

1. Instala [Node.js](https://nodejs.org) (versión 18 o mayor).
2. En la carpeta del proyecto:

   ```bash
   npm install
   ```

3. Copia `.env.example` como `.env` y pega tu cadena de Atlas.
4. Arranca:

   ```bash
   npm start
   ```

5. Abre <http://localhost:3000>. Para simular "otra laptop", abre la misma
   dirección en otra ventana o en tu teléfono (usando la IP local de tu compu):
   cambia un marcador en una y verás la actualización en la otra.

---

## La demo para el profe

1. Abre la URL de Render en tu laptop.
2. Pide a un compañero que abra la **misma URL** en la suya.
3. Que él cambie el marcador de España en el panel de administrador.
4. En tu pantalla aparecerá el cambio en ~3 segundos, junto con el aviso
   "Actualización recibida de otro dispositivo". El indicador del menú dirá
   **"En vivo · sincronizado"**.

---

## Dónde inyectar datos reales (para tu backend)

En `public/index.html`, los datos "semilla" están en `SEED_GROUPS`, `SEED_R32`,
`SEED_R16`, `SEED_R8` y `SEED_SF`. Esos son los resultados reales del Mundial y
se usan la primera vez que arranca (o en modo local). A partir de ahí, el estado
compartido vive en Mongo.
