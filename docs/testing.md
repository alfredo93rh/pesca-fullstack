# Pruebas

En este documento recojo las pruebas que hago a la aplicación y los fallos o mejoras que salen de ellas. Lo voy completando a medida que avanza el proyecto.

## 1. Pruebas con datos reales

### 1.1 Mareas (30/12/2026)

**Qué probé:** que las horas de pleamar y bajamar que calcula la app a partir de Open-Meteo se parecen a las de una tabla oficial de mareas.

**Cómo:** abrí el detalle de la Playa de la Concha y lo comparé con una tabla oficial de mareas del mismo día.

| | App | Tabla oficial | Diferencia |
|---|---|---|---|
| Bajamar | 15:25 | 15:29 | 4 min |
| Pleamar | 21:50 | 21:53 | 3 min |
| Diferencia entre bajamar y pleamar | 2,40 m | 2,37 m | 3 cm |

**Resultado:** las horas y lo que sube el agua coinciden muy bien. Las alturas no: la app mostraba −1,68 m y +0,72 m, y la tabla 1,05 m y 3,42 m.

**Causa:** se miden desde puntos distintos. Open-Meteo usa el nivel medio del mar y las tablas oficiales el cero hidrográfico (aproximadamente el nivel de las mareas más bajas).

**Mejora aplicada:** en lugar de la altura, la app muestra **cuánto sube o baja el agua desde la marea anterior** ("Pleamar 21:50 · Sube 2,4 m"), que se entiende sin saber desde dónde se mide. Detalles en [design.md](design.md#81-marea).

> Nota: la tabla consultada era de la Playa de la Concha de Santander y la zona de ejemplo es la de San Sebastián. Sirve igualmente como comparación porque en el Cantábrico la marea llega casi a la misma hora a toda la costa.
