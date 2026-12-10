# 14 — Trazabilidad de requerimientos

| Campo | Valor |
|---|---|
| Versión | 0.4 (borrador) |
| Relacionado con | [00](00-business-overview.md) · [04](04-business-processes.md) · [05](05-functional-requirements.md) · [07](07-business-rules.md) · [08](08-user-stories.md) · [09](09-acceptance-criteria.md) |

Cadena de trazabilidad: **Objetivo → Necesidad → Proceso → Requerimiento → Regla → Historia → Escenario de aceptación.**

## 1. Necesidades y objetivos

| Necesidad | Objetivos | Requerimientos que la cubren |
|---|---|---|
| NEC-01 Centralizar la oferta | OBJ-G, OBJ-01, OBJ-02 | RF-004, RF-005 |
| NEC-02 Encontrar y explorar | OBJ-01 | RF-008 a RF-013 |
| NEC-03 Pedir adoptar y que el responsable decida | OBJ-03 | RF-014 a RF-019 |
| NEC-04 Proteger el contacto | OBJ-03 | RF-009, RF-017, RF-019 |
| NEC-05 Mantener la disponibilidad | OBJ-G | RF-005, RF-006, RF-007, RF-018 |
| NEC-06 Uso simultáneo con datos compartidos | OBJ-05 | RF-001 a RF-003, RF-020, RF-023 |
| NEC-07 Demostrar el proceso completo | OBJ-04 | RF-021, RF-022; escenario CA-001 |

## 2. Matriz por requerimiento funcional

| RF | Necesidad | Proceso | Reglas | Historias | Escenarios |
|---|---|---|---|---|---|
| RF-001 | NEC-06 | PR-01 | RN-002, RN-003 | HU-001 | CA-001, CA-013 |
| RF-002 | NEC-06 | PR-01 | RN-002, RN-003 | HU-002 | CA-013, CA-018 |
| RF-003 | NEC-06 | PR-01 | RN-002 | HU-003 | CA-013, CA-016 |
| RF-004 | NEC-01 | PR-02 | RN-001, RN-012, RN-014, RN-015, RN-021 | HU-004 | CA-001, CA-019, CA-022 |
| RF-005 | NEC-01, NEC-05 | PR-03 | RN-012, RN-015, RN-018 | HU-005 | CA-017 |
| RF-006 | NEC-05 | PR-03 | RN-005, RN-010, RN-012, RN-013 | HU-006 | CA-004 |
| RF-007 | NEC-05 | PR-03 | RN-012 | HU-007 | CA-001, CA-007 |
| RF-008 | NEC-02 | PR-04 | RN-005, RN-016 | HU-008 | CA-001, CA-008, CA-009 |
| RF-009 | NEC-02, NEC-04 | PR-04 | RN-004, RN-005, RN-006, RN-011 | HU-009 | CA-007, CA-008 |
| RF-010 | NEC-02 | PR-04 | RN-005, RN-016, RN-017 | HU-010 | CA-009, CA-010 |
| RF-011 | NEC-02 | PR-04 | RN-005, RN-014 | HU-011 | CA-008, CA-009, CA-012, CA-020 |
| RF-012 | NEC-02 | PR-04 | RN-001, RN-005 | HU-012 | CA-009 |
| RF-013 | NEC-02 | PR-05 | RN-004, RN-016 | HU-013 | CA-010, CA-011 |
| RF-014 | NEC-03 | PR-06 | RN-004, RN-006, RN-007, RN-008, RN-011, RN-022 | HU-014 | CA-001, CA-003, CA-005, CA-007, CA-022 |
| RF-015 | NEC-03 | PR-06 | RN-008 | HU-015 | CA-001 |
| RF-016 | NEC-03 | PR-07 | RN-008, RN-012 | HU-016 | CA-001 |
| RF-017 | NEC-03, NEC-04 | PR-07 | RN-006, RN-008, RN-009, RN-012, RN-022 | HU-017, HU-018 | CA-001, CA-002, CA-003, CA-006 |
| RF-018 | NEC-03, NEC-05 | PR-07, PR-03 | RN-008, RN-009, RN-010 | HU-017, HU-019 | CA-002, CA-004 |
| RF-019 | NEC-03, NEC-04 | PR-08 | RN-006, RN-008 | HU-019, HU-020 | CA-001, CA-002, CA-004, CA-008 |
| RF-020 | NEC-06 | PR-09 | RN-002 | HU-021 | CA-001, CA-014 |
| RF-021 | NEC-07 | PR-09 | RN-020 | HU-022 | CA-015, CA-021 |
| RF-022 | NEC-07 | PR-10 | RN-019, RN-020 | HU-023 | CA-016, CA-021 |
| RF-023 | NEC-06 | PR-09 | RN-018, RN-022 | HU-024 | CA-005, CA-006, CA-017 |

## 3. Matriz por regla de negocio

| Regla | Requerimientos | Escenarios |
|---|---|---|
| RN-001 | RF-004, RF-005, RF-012 | CA-009 |
| RN-002 | RF-001, RF-002, RF-003, RF-020 | CA-013, CA-014 |
| RN-003 | RF-001, RF-002, RF-004, RF-014 | CA-007 |
| RN-004 | RF-009, RF-013, RF-014 | CA-007 |
| RN-005 | RF-006, RF-008 a RF-012 | CA-001, CA-009 |
| RN-006 | RF-009, RF-014, RF-017, RF-019 | CA-001, CA-008 |
| RN-007 | RF-014 | CA-003, CA-004 |
| RN-008 | RF-014 a RF-019 | CA-002, CA-003 |
| RN-009 | RF-017, RF-018 | CA-001, CA-002 |
| RN-010 | RF-006, RF-018 | CA-004 |
| RN-011 | RF-009, RF-014 | CA-005 |
| RN-012 | RF-004 a RF-007, RF-016, RF-017 | CA-001 |
| RN-013 | RF-006, RF-022 | CA-004 |
| RN-014 | RF-004, RF-011, RF-012 | CA-012 |
| RN-015 | RF-004, RF-005 | CA-022 |
| RN-016 | RF-008, RF-010, RF-013 | CA-010, CA-011 |
| RN-017 | RF-010 | CA-010 |
| RN-018 | RF-005, RF-006, RF-023 | CA-017 |
| RN-019 | RF-022 | CA-016 |
| RN-020 | RF-021, RF-022 | CA-015, CA-016 |
| RN-021 | RF-004 | CA-001 |
| RN-022 | RF-014, RF-017, RF-023 | CA-005, CA-006 |

## 4. Requerimientos no funcionales y su alcance

| Categoría | RNF | Afectan principalmente a |
|---|---|---|
| Seguridad y privacidad | RNF-001 a RNF-005 | RF-009, RF-011, RF-014, RF-019 |
| Rendimiento | RNF-006 a RNF-009 | RF-004, RF-012, RF-020 |
| Disponibilidad | RNF-010, RNF-011 | RF-011 |
| Escalabilidad | RNF-012, RNF-013 | RF-004, RF-021 |
| Usabilidad | RNF-014 a RNF-017 | Todos |
| Accesibilidad | RNF-018 a RNF-020 | RF-008, RF-010, RF-011 |
| Compatibilidad | RNF-021 a RNF-023 | Todos, RF-020 |
| Mantenibilidad | RNF-024 a RNF-026 | RF-008, RF-010, RF-011 |
| Auditoría y trazabilidad | RNF-027, RNF-028 | RF-018, RF-023 |
| Integridad de datos | RNF-029 a RNF-032 | RF-017, RF-018, RF-022, RF-023 |
| Recuperación | RNF-033 a RNF-035 | RF-004, RF-021, RF-022 |

## 5. Decisiones que originan requerimientos

| Decisión | Requerimientos |
|---|---|
| D-17 | RF-014, RF-016, RF-017, RF-019; RN-006, RN-008 |
| D-18 | RF-015 |
| D-19, D-22, D-34 | RF-018; RN-009, RN-010 |
| D-24, D-35 | RF-001, RF-002; RN-002 |
| D-25, D-32 | RF-022, RF-003; RN-019 |
| D-14, D-15 | RF-011; RN-014 |
| D-28 | RF-008, RF-010, RF-011; RN-005 |
| D-29 | RN-007, IC-10 |

## 6. Control de cobertura

| Verificación | Resultado |
|---|---|
| Todo RF tiene al menos una historia | Sí (23 de 23). |
| Todo RF tiene al menos un escenario de aceptación | Sí (23 de 23). |
| Toda regla es citada por al menos un RF | Sí (22 de 22). |
| Todo objetivo tiene al menos un RF que lo cubre | Sí. OBJ-04 se cubre con RF-021, RF-022 y el escenario CA-001; OBJ-05 con RF-020 y RF-023. |
| Toda necesidad tiene al menos un RF | Sí. |
| RF sin regla de negocio propia | RF-015 y RF-020 solo referencian RN-008 y RN-002; son comportamientos del sistema más que políticas. |
| Duplicidades | Ninguna detectada. |
| Vacíos funcionales conocidos | Ver preguntas abiertas en [13](13-open-questions.md). |
