# Unwetterzentrale

Alertas meteorológicas oficiales de su región, leídas del feed público del Deutscher Wetterdienst (DWD). No se necesita cuenta ni clave de API; el servicio se consulta por Internet (nube) y cubre Alemania.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Unwetterzentrale** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

- **Región**: parte del nombre de un distrito, ciudad o estado, tal como lo escribe el DWD (`Berlin`, `Kreis Konstanz`, `Bayern`). Se conserva una alerta si su región o su estado contiene ese texto.
- **Nivel mínimo**: de 1 (menor) a 4 (extremo). Las alertas por debajo se ignoran.
- **Intervalo de actualización**: frecuencia de lectura del feed, de 60 a 3600 segundos.

El botón **Comprobar las alertas ahora** lee el feed e indica cuántas alertas se encontraron.

## Uso

El dispositivo **Weather alerts** aparece en la pestaña Descubrimiento. Tiene dos características: el nivel de alerta más alto de la región (0 = sin alerta, 4 = extremo) y el titular de la alerta más grave.

## Escenas y paneles

- **Disparador «Nueva alerta meteorológica»**: se emite una vez por cada alerta publicada tras el arranque de la integración (las alertas ya activas al arrancar no se repiten). Filtre por gravedad; la escena recibe `severity`, `level`, `event`, `region` y `headline`.
- **Acción «Comprobar las alertas meteorológicas»**: lee el feed ahora y devuelve `count`, `max_level` y `headline` a las acciones siguientes.
- **Widget «Alertas meteorológicas»**: el nivel máximo, la región, el número de alertas, las más graves y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-unwetterzentrale/issues).
