# Eficiencia de trabajo y evidencia

1. Define el criterio de aceptación, base Git y riesgo del bloque. Usa Development para ejecución habitual y Audit para incertidumbre que justifique revisión más profunda. Consulta el issue/PR y lee fragmentos relevantes. Resume procesos y registros localmente y evita copiar historial o resultados extensos al hilo.
2. Activa solo la skill, el MCP o el complemento que resuelva una necesidad concreta. Conserva las validaciones y autorizaciones aplicables. Agrupa comprobaciones locales independientes y reúne prerrequisitos antes de solicitar operaciones que compartan autorización. Respeta la decisión de cada revisión automática.
3. Ajusta las pruebas al riesgo. En configuraciones y documentos verifica formato, referencias y comportamiento afectado. En código verifica los contratos y flujos tocados. Las migraciones, permisos, concurrencia, persistencia o interfaces requieren las comprobaciones de integración, seguridad o accesibilidad aplicables. Ejecuta las pruebas obligatorias de aceptación y cierre del proyecto.
4. Registra en GitHub el SHA probado, el comando o procedimiento, el entorno, el resultado, el enlace a la evidencia y los límites. Reutiliza la evidencia si el entorno y el criterio siguen vigentes para ese SHA. Ante otro SHA, documenta el diff que permite trasladar una comprobación específica. Repite cuando pueda cambiar el resultado, haya un fallo o se exija una revisión independiente.
5. Usa GitHub como fuente de verdad. Antes de cambiar de hilo, deja el [traspaso de cinco líneas](../templates/encargo-y-traspaso.md) en el issue o PR. Inicia el siguiente hilo con ese enlace. Si GitHub falla, conserva el traspaso local y reconcilia al restablecer acceso.

## Medición local

Compara bloques equivalentes con el mismo modelo, clase de tarea, alcance de verificación y condiciones de caché comparables. Apunta el perfil y el intervalo con zona. Conserva métricas agregadas y registra diferencias de entorno o de alcance.

```sh
node tools/measure-codex.mjs '2026-12-10T09:00:00-05:00' '2026-12-10T11:00:00-05:00' "<ruta-del-checkout>"
```

El rango incluye el inicio y excluye el fin. La ruta es opcional y por defecto se usa el directorio actual. El medidor lee los JSONL locales disponibles y deduplica por respuesta. Separa entrada total, entrada fuera de caché, salida total y razonamiento. El razonamiento forma parte de la salida. Cada métrica indica cuántas muestras tenía disponibles y muestra `null` si faltan todas.

El grupo del revisor se identifica por `codex-auto-review`. La atribución es observada cuando el modelo consta en el evento o en el turno y hay metadatos suficientes para el grupo. Es aproximada si se recurre al último modelo o al origen del hilo, y desconocida si faltan ambos. Los tiempos del revisor corresponden a eventos completados y pueden solaparse. La cuota inicial, final y máxima observada pertenece a ventanas compartidas con otras sesiones. Sirve como señal de presión sobre el límite y carece de atribución causal a un bloque. La cobertura depende de los JSONL de cada cliente y versión. Conserva los registros originales en local.
