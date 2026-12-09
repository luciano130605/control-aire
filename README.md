# Frío — control del aire

App mobile-first para controlar un aire acondicionado por infrarrojo con un **ESP32**.
Hecha con **React 19 + TypeScript + Tailwind CSS v4 + Motion**.

En producción: **https://controlaire.lucianodelapena.com** · landing en `/landing/`.
Backend (casa compartida): repo [`control-aire-back`](https://github.com/luciano130605/control-aire-back).

## Scripts

```bash
npm install
npm run dev           # desarrollo en http://localhost:5173
npm run build         # build de producción en dist/
npm run build:single  # un único index.html autocontenido en dist-single/
npm run typecheck
npm test              # tests (vitest)
npm run check         # typecheck + tests + build (lo mismo que corre CI)
```

## Variables de entorno

Copiá `.env.example` a `.env`:

| Variable | Para qué |
| --- | --- |
| `VITE_SITE_URL` | Dirección pública de la app: links de invitación, QR e imagen al compartir. |
| `VITE_API_URL` | Backend de la casa compartida. Si está vacía, la app funciona sola en el celu. |

## Casa compartida

1. **Equipo → Casa → Invitar a alguien**: la primera vez se crea la casa en el servidor con lo que tenés en el celu.
2. Se genera un código de un solo uso (vence en 7 días) con QR y link `…/?invitacion=CODIGO`.
3. Quien lo abre pone su nombre y entra: ve los mismos aires, horarios y tarifa.
4. Todo cambio se sube al servidor y llega en vivo (WebSocket) a los demás celus.
5. El dueño puede pasar a alguien a **Solo ver** (no puede cambiar nada) o **quitarlo** (se le corta el acceso al instante).

La lógica está en `src/lib/cloud.ts` y `src/features/household/` (`CloudSync`, `JoinHome`, `Household`).

## Deploy

- **Vercel**: proyecto conectado a este repo; cada push a `main` se publica. `vercel.json` tiene las rutas de la SPA y la landing.
- Variables en Vercel: `VITE_SITE_URL` y `VITE_API_URL`.
- Dominio: registro `CNAME controlaire → cname.vercel-dns.com` en el DNS de lucianodelapena.com.

## PWA e imagen para compartir

- La app se puede instalar en el celu (Android: "Instalar app"; iPhone: Compartir → "Agregar a inicio").
  El botón está en **Equipo → Instalá Frío**, junto con **Compartir link**.
- Funciona sin conexión: el service worker guarda la app y las fuentes (`vite-plugin-pwa`).
- Íconos, imagen para compartir (1200×630) y capturas están en `public/`.
- Para que la vista previa al compartir el link funcione, poné la URL pública en `.env`:

  ```
  VITE_SITE_URL=https://tu-dominio.com
  ```

  Las redes sociales necesitan la dirección completa de la imagen, por eso no alcanza con una ruta relativa.

## Estructura

```
src/
├─ components/
│  ├─ icons/Icons.tsx        set de íconos propio (SVG a color con degradés)
│  ├─ layout/                marco del teléfono, navegación, barra de pestañas, QR
│  └─ ui/                    Card, Toggle, Segmented, Sheet, Toast, ShimmerButton, RollingDigits, AnimatedNumber
├─ features/
│  ├─ control/               dial, split animado, modos, escenas, temporizador
│  ├─ schedule/              horarios (deslizar para borrar) y hoja de nuevo horario
│  ├─ usage/                 consumo con barras animadas y curva de temperatura
│  └─ device/                estado del ESP32, firmware, aprender códigos IR
├─ store/                    estado global tipado (useReducer + Context) y simulación
├─ lib/                      tipos, constantes, formato, hápticos, cliente ESP32
└─ hooks/
```

## Conectar el ESP32 de verdad

Hoy la app corre con datos simulados (`store/AppStore.tsx`, acción `sim/tick`).
Para usar la placa, reemplazá la simulación por `connectEsp32()` de `src/lib/esp32.ts`
y mandá el estado de la pieza cada vez que cambie. El protocolo propuesto está documentado ahí.

## Detalles

- Mobile-first: en el celular ocupa toda la pantalla y respeta las áreas seguras (notch, barra inferior).
  En escritorio se muestra dentro de un marco de teléfono con un QR para abrirla en el celu.
- Gestos: deslizar entre pantallas, arrastrar el dial, deslizar un horario para borrarlo, arrastrar la hoja para cerrarla.
- Accesibilidad: roles ARIA (slider, switch, radiogroup, tablist), foco visible, teclado en el dial y respeto de `prefers-reduced-motion`.
- Vibración corta en Android en cada interacción.
