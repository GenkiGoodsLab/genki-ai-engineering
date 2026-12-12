---
name: project-architecture
description: Diseña o revisa arquitectura y decisiones técnicas ante requisitos, integraciones o cambios estructurales relevantes, en proyectos nuevos o existentes. No usar para envolver una corrección pequeña en un rediseño general.
---

# Project Architecture

## Activación y límites
Activa para definir límites del sistema, contratos, datos, selección tecnológica o cambios con impacto estructural. Abarca web, móvil, automatización, escritorio, juegos e investigación. Para un arreglo localizado, inspecciona lo necesario y resuélvelo sin producir una arquitectura nueva. Diseñar no autoriza migrar, instalar servicios ni modificar producción.

## Procedimiento
1. Aclara escenarios de usuario, criterios de aceptación y restricciones: plataforma, equipo, plazos, privacidad, disponibilidad y presupuesto. Separa requisitos confirmados de crecimiento hipotético. Si falta demanda, identifica la dependencia de descubrimiento sin bloquear trabajo técnico independiente.
2. En un repositorio existente, lee instrucciones aplicables, estado Git y comandos documentados. Busca con precisión puntos de entrada, módulos, datos, pruebas e integraciones; inspecciona rutas afectadas antes de proponer reemplazos. Respeta trabajo sin confirmar y convenciones vigentes.
3. Formula la decisión mínima necesaria. Compara el estado actual o solución simple con alternativas plausibles, según requisitos, capacidades reales, mantenimiento y reversibilidad. No añadas microservicios, colas, motores o bases por anticipación sin una presión concreta.
4. Define responsabilidades y dependencias de módulos. Describe contratos: entradas/salidas, errores, validación, estado, compatibilidad y límites de confianza. En juegos o medios, incluye el ciclo de ejecución y presupuesto temporal cuando aplique. Un diagrama o tabla solo si aclara relaciones importantes.
5. Define propiedad y ciclo de vida de datos, permisos mínimos, secretos, integraciones y fallos esperables. Considera pérdida de conectividad, reintentos/idempotencia o consistencia solo donde afecten al comportamiento real. No accedas a datos de producción para completar el diseño.
6. Estima infraestructura y operación con supuestos explícitos, fecha y fuentes de precios si se usan. Considera soporte, observabilidad y recuperación proporcionales. Diferencia coste conocido de escenarios; especifica qué señal justificaría escalar y cómo migrar sin romper contratos.
7. Propón una secuencia incremental: primer corte útil, compatibilidad/migración si procede, comprobaciones y reversión. Registra la decisión y sus consecuencias en la documentación ya existente, o entrega una nota breve si no se autorizó escribir en el proyecto.

## Herramientas y coordinación
Usa archivos, Git y búsquedas locales antes de reconstruir el sistema desde cero. Para decisiones dependientes de versiones o APIs, consulta la documentación oficial pertinente; conserva versión y enlace. No repitas investigaciones vigentes sin motivo. Una herramienta ofrecida no demuestra SDK, autenticación o infraestructura listos; comprueba solo lo que la decisión necesita.
Usa `evidence-quality` para concretar validación y `product-discovery` para incertidumbre comercial material. Deriva UI, pagos, seguridad o motor específicos a la skill correspondiente cuando aplique.

## Calidad, entrega y cierre
Entrega: requisitos y supuestos; mapa actual/propuesto; decisión y alternativas descartadas con razón; contratos/datos/seguridad; costes y límites; plan incremental, pruebas y reversión. Mantén una decisión pequeña como una nota pequeña.
Finaliza cuando el primer incremento pueda implementarse y verificarse sin contradicciones importantes, o declara el dato/decisión pendiente. No declares escalabilidad, seguridad o rendimiento demostrados por un diagrama.
