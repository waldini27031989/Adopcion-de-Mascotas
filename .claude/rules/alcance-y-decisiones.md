# Alcance y decisiones

Se carga siempre: son los límites que evitan trabajo equivocado. El detalle vive en `docs/requirements/13-open-questions.md` (D-01 a D-41) y `docs/requirements/02-scope.md`.

## Fuera de alcance (no implementar ni proponer)

Autenticación real con contraseñas, validación de identidad, aprobación formal de adopciones, chat, notificaciones por canales externos, seguimiento posterior, coincidencias mutuas tipo Tinder, Elasticsearch real, navegación o distancias en el mapa, ubicación exacta del responsable, administración o moderación, refugios u organizaciones, eliminar publicaciones y cancelar solicitudes (estas dos, versión posterior). Especies: solo perro o gato.

Los únicos borrados permitidos son: quitar un favorito, quitar una foto de una mascota propia al editarla (siempre queda una) y restaurar los datos de demostración.

## Cómo tratar una decisión

- Una decisión D-xx confirmada no se reabre ni se contradice en código: si estorba, se avisa y se actualiza el documento primero.
- Una funcionalidad que no esté en un RF no se construye, aunque parezca útil. Se propone como pregunta al usuario.
- Si una pregunta abierta (PA-xx) bloquea el trabajo, se usa su «por defecto» documentado y se deja constancia en el resumen.
