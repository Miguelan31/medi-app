# Medi App

Aplicación web instalable, de uso personal, para estudiar medicina y comprobar qué se recuerda.

> Material de estudio, no sirve para decidir sobre pacientes.

## Abrir la app

Cuando esté publicada: <https://miguelan31.github.io/medi-app/>

- **Celular:** abre el enlace y elige "Añadir a pantalla de inicio" o "Instalar" en el menú del navegador.
- **Computador:** usa el icono de instalar de la barra de direcciones (Chrome o Edge).

Después de la primera visita funciona sin internet. El progreso se guarda solo en ese dispositivo: en
**Progreso** puedes exportar una copia e importarla en otro.

## Trabajar en el proyecto

Requiere Node 22.18 o posterior.

```bash
npm install
npm run dev        # abrir en modo de trabajo
npm run comprobar  # tipos, pruebas, contenido, compilación y peso
```

## Documentación

| Documento | Contenido |
| --- | --- |
| [CLAUDE.md](CLAUDE.md) | Reglas de trabajo e índice de archivos |
| [docs/concepto.md](docs/concepto.md) | Qué es y qué no es la app |
| [docs/diseno.md](docs/diseno.md) | Sistema visual |
| [docs/arquitectura.md](docs/arquitectura.md) | Estructura, datos y decisiones técnicas |
| [docs/contenido.md](docs/contenido.md) | Formato y verificación de lecciones |
| [docs/errores.md](docs/errores.md) | Errores corregidos y la prueba que evita cada uno |
| [docs/fuentes.md](docs/fuentes.md) | Registro de fuentes |
| [docs/avance.md](docs/avance.md) | Fase actual y pendientes |
