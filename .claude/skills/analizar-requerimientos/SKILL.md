---
name: analizar-requerimientos
description: Analiza una funcionalidad, historia de usuario, RF o iteración ANTES de construirla y entrega un paquete de contexto mínimo - requisitos, reglas de negocio, dependencias entre ellos, decisiones vigentes, entidades afectadas y criterios de aceptación. Úsala siempre que el usuario pida "analiza", "qué implica", "qué necesito saber para", "dependencias de", "qué reglas aplican a" o empiece una tarea de construcción sin haber localizado todavía sus requisitos, aunque no diga la palabra "análisis".
---

# Analizar requerimientos

Produce, para una tarea concreta, **solo** los requisitos que la afectan. Evita leer la documentación completa: ese es el objetivo.

## Cuándo usarla
- Antes de implementar, estimar o revisar una funcionalidad, historia (HU), RF o iteración (IMP).
- Cuando el usuario pregunta qué reglas, dependencias o decisiones afectan a algo.

No la uses para buscar errores en la documentación (→ `detectar-vacios`) ni para escribir código (→ `implementar-historia`).

## Procedimiento
1. **Ubicar.** Abre `docs/00-indice.md` (o el índice del proyecto; si no existe, avisa y propone crearlo). Identifica el ID de partida (HU, RF, IMP o texto libre → busca el RF con `grep`).
2. **Seguir la cadena de trazabilidad** con lecturas por rango, nunca archivos completos: HU → RF → RN → CA → proceso (PR). Tras cada paso, anota los IDs nuevos que aparecen.
3. **Decisiones.** Para cada RF/RN, busca las D-xx citadas en el registro de decisiones y confirma que no estén reemplazadas. Una decisión reemplazada no se aplica.
4. **Dependencias.** Clasifica: de datos (entidades e invariantes), de otros RF (precondiciones, orden de construcción según el plan o el roadmap), técnicas (librerías, integraciones) y de reglas transversales (RNF, seguridad, accesibilidad).
5. **Reglas de negocio.** Lista cada RN con su efecto concreto sobre la tarea (validación, bloqueo, cambio de estado), no solo su ID.
6. **Ampliar solo si hace falta:** abre la sección de arquitectura o modelo de datos únicamente para las entidades y capas que la tarea toca.

## Entrega (formato fijo, máximo ~40 líneas)
```
Objetivo:        <una frase>
Requisitos:      RF-xxx, HU-xxx  (qué exige cada uno en una línea)
Reglas:          RN-xxx → efecto sobre la tarea
Decisiones:      D-xx vigentes que condicionan
Dependencias:    <de qué debe existir antes>  /  <qué desbloquea>
Datos:           entidades/campos/invariantes afectados
Aceptación:      CA-xxx que lo verifican
Dudas:           <ambigüedades halladas; si son varias, recomienda ejecutar detectar-vacios>
Leído:           <lista de documentos/secciones consultados>
```
Si un dato no está en la documentación, escribe «no documentado»; no lo inventes.
