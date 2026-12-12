---
name: evidence-quality
description: Planifica y comprueba criterios de aceptación, regresiones y evidencias de una entrega o cambio; coordina revisión funcional, visual y técnica según riesgo. No iniciar una auditoría completa ante cualquier edición trivial.
---

# Evidence Quality

## Activación y límites
Activa al verificar una funcionalidad, revisar una entrega, evaluar regresiones o sustentar una afirmación de calidad. Ajusta profundidad a impacto y reversibilidad. No conviertas tareas pequeñas en una batería universal ni uses una prueba sintética como aprobación de todo el producto. Revisión y pruebas no autorizan correcciones, publicaciones o accesos adicionales por sí solas.

## Procedimiento
1. Identifica alcance, requisitos, comportamiento anterior y criterios observables de aceptación. Si son ambiguos, formula el mínimo comprobable y señala lo pendiente. Distingue implementación, comprobación técnica y validación con usuarios.
2. Elige pruebas por riesgo: camino principal, borde/fallo relevante y regresiones en contratos o rutas afectadas. Usa pruebas existentes antes de añadir nuevas; no escribas tests que solo reflejen el texto de la implementación. Utiliza datos sintéticos y entornos aislados para situaciones sensibles.
3. Ejecuta lo autorizado y registra comando o pasos, versión/contexto relevante, resultado esperado/observado y evidencia mínima. Comprueba códigos de salida y afirmaciones reales. Evita logs completos con datos privados; registra fallos de entorno separadamente de defectos del producto.
4. Cuando haya UI, inspecciona tareas, estados y tamaños pertinentes; verifica teclado, foco, nombres accesibles, contraste y movimiento cuando apliquen. Combina automatización y juicio visual; una captura o un score no certifica accesibilidad completa.
5. Mide rendimiento solo con escenario, carga y entorno definidos. Distingue medición de estimación y no generalices una ejecución aislada. No ejecutes cargas sobre sistemas reales sin autorización.
6. Para revisión de cambios, usa un revisor disponible cuando la delegación esté solicitada y aporte valor. Si no, revisa directamente; no instales componentes para cumplir un nombre. Traza hallazgos hasta escenario y evidencia; separa defectos demostrados, riesgos plausibles y preferencias. No inventes hallazgos.
7. Para seguridad, selecciona la skill Codex Security correspondiente al objetivo: diff para cambios, triage para hallazgos dados, escaneo completo solo con alcance adecuado. No prometas ausencia de vulnerabilidades tras un pase ni repitas escaneos sin nueva razón.
8. Comunica estado por criterio: comprobado, fallido, bloqueado o no probado. Indica qué permite concluir la evidencia y qué no. Repite solo lo afectado por cambios o fallos nuevos; deriva correcciones fuera del alcance en lugar de aplicarlas silenciosamente.

## Navegador y entorno
- Elige un navegador o arnés disponible según la prueba. Comprueba acceso a localhost o a archivos cuando sea necesario. Usa sesiones temporales y datos ficticios. Si el entorno bloquea una prueba, registra el límite y usa las autorizaciones vigentes.

## Entrega y cierre
Entrega una matriz breve de criterio, prueba, resultado y evidencia; hallazgos priorizados con ubicación/reproducción; límites y siguiente acción. Un fallo de infraestructura no es automáticamente un defecto funcional.
Finaliza con los criterios comprobados y los pendientes explícitos. Si una condición crítica no puede probarse, concluye «validación incompleta», no «aprobado». No delegues ni corrijas por defecto.
