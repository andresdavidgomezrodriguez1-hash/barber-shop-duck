# 💈 Barber Shop Duck— Sitio Web

## Estructura del proyecto
```
barbershop/
├── index.html        ← Página principal
├── css/
│   └── style.css     ← Estilos
├── js/
│   └── app.js        ← Lógica (reservas, calendario, usuarios)
├── img/
│   └── (tus fotos aquí)
└── README.md
```

## Cómo usar en Visual Studio Code

1. Abre la carpeta `barbershop/` en VS Code
2. Instala la extensión **Live Server** (de Ritwick Dey)
3. Click derecho en `index.html` → **"Open with Live Server"**
4. El sitio abre en tu navegador automáticamente

## Personalización

### 📸 Fotos de publicidad
Agrega tus imágenes en la carpeta `img/` y en `index.html` reemplaza:
```html
<div class="gallery-placeholder">...</div>
```
Por:
```html
<img src="img/TU_FOTO.jpg" style="width:100%;height:100%;object-fit:cover;border-radius:8px">
```

### 📍 Dirección exacta
Cuando tengas la dirección exacta, en `index.html` busca:
```html
<em id="direccionTexto">— Dirección exacta próximamente —</em>
```
Y reemplaza el texto. También actualiza el mapa buscando un nuevo embed de Google Maps.

### 🔐 Contraseña del admin
En `js/app.js` busca:
```javascript
adminUser: 'admin',
adminPass: 'ducketsa2025',
```
Cámbiala por la que quieras.

### 📲 Notificaciones WhatsApp
Las notificaciones llegan automáticamente al número **+573189306234** cada vez que alguien reserva. El WhatsApp se abre con el mensaje de la reserva lista para enviar.

## Cómo funciona cada sección

| Función | Descripción |
|---|---|
| **Reservas** | Los clientes eligen fecha y hora. Los horarios ocupados se tachan. |
| **Cuenta cliente** | Entran solo con su nombre, sin contraseña. |
| **Panel admin** | Usuario: `admin` / Contraseña: `ducketsa2025` |
| **Estado abierto/cerrado** | Se actualiza automáticamente según el horario. |
| **WhatsApp** | Al confirmar reserva, abre WhatsApp con el mensaje listo. |

## Horario configurado

- **Lunes a Viernes:** 7:00 AM–11:00 AM y 7:00 PM–9:00 PM
- **Fines de semana y festivos:** Todo el día (7:00 AM–8:00 PM)

Para cambiar horarios, edita la función `getSlots` en `js/app.js`.
