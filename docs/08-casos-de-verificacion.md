# 08 · Casos de verificación manual

| | |
|---|---|
| Alcance | Un caso exitoso y un caso de entrada inválida, con pasos manuales, resultado esperado y la prueba automática que los cubre. Los escenarios completos están en [CA](requirements/09-acceptance-criteria.md); aquí solo lo necesario para repetirlos a mano. |
| Requisitos | RF-002, RF-014, RN-006, RNF-018 a RNF-020 |

**Preparación:** `npm run dev`, abrir `http://localhost:5173/` en una pestaña nueva (o `npm run e2e`, que arranca su propio servidor). Si hay datos previos, usar «Restaurar datos de demostración».

## 1. Caso exitoso: solicitar la adopción de una mascota

Cubre el flujo principal (CA-001, pasos 3 y 4) y se puede hacer solo con teclado.

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | Abrir `#/acceso` y elegir **Pablo Soliz** (Tab hasta su botón, Enter). | Se abre «Explorar» con el catálogo de mascotas. |
| 2 | Abrir el perfil de **Luna**. | Se ve la ficha; el contacto del responsable **no** aparece y se indica que se desbloquea al ser aceptado (RN-006). |
| 3 | Pulsar **Quiero adoptar**. | Se abre un diálogo con el foco dentro; Escape lo cierra sin enviar nada. |
| 4 | Escribir un mensaje («Tengo patio») y pulsar **Enviar solicitud**. | Aparece «Tu solicitud está pendiente. El responsable la revisará.» y el contacto sigue oculto. |
| 5 | En otra pestaña, entrar como **Ana Flores** y abrir «Mis mascotas». | Luna muestra «1 solicitud pendiente» sin recargar. |

Pruebas automáticas: [e2e/keyboard.spec.ts](../e2e/keyboard.spec.ts) (pasos 1 a 4 con solo teclado), [e2e/adoption.spec.ts](../e2e/adoption.spec.ts) (RF-014, paso 5 y CA-001 completo).

## 2. Caso de entrada inválida: registro con datos incorrectos

Cubre la validación del formulario de registro (RF-002) y los mensajes de error (RNF-019, RNF-020).

| # | Acción | Resultado esperado |
|---|---|---|
| 1 | En `#/acceso` pulsar **Registrarme**. | Se abre «Crea tu usuario» con la ayuda «Indica al menos un teléfono o un correo.». |
| 2 | Pulsar **Crear usuario y entrar** sin escribir nada. | Aviso «Revisa los campos marcados.»; el campo Nombre queda marcado (borde, icono y texto «Escribe tu nombre.») y recibe el foco. No se crea ningún usuario. |
| 3 | Escribir un nombre y, en Teléfono, `abc`; enviar. | «Revisa el teléfono: solo números, de 7 a 15 dígitos.»; el foco pasa a Teléfono. |
| 4 | Cambiar el teléfono por `591-7000-0001` (el de Ana Flores) y enviar. | «Ese contacto ya está registrado. Elígelo de la lista.», con el botón «Entrar como Ana Flores» como salida. |
| 5 | Escribir un teléfono nuevo (`70001234`) y enviar. | Se crea el usuario y se entra a «Explorar». |

Pruebas automáticas: [e2e/sessions.spec.ts](../e2e/sessions.spec.ts) (RF-002 para los pasos 2 y 3, CA-018 para el 4) y [src/domain/validation/validation.test.ts](../src/domain/validation/validation.test.ts) para las reglas.
