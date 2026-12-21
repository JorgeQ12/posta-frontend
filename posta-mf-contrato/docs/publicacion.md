# Distribución local

El [manifiesto](../package.json) marca el paquete como privado. El Shell y los cuatro MF lo instalan por referencia local dentro de `posta-frontend`.

Desde la raíz del frontend, `node compilar.mjs instalar` instala y compila primero el contrato. Con dependencias vigentes, `node compilar.mjs` vuelve a compilar el contrato y las cinco aplicaciones en orden.

El paquete apunta a `dist/index.js` y `dist/index.d.ts`. La lista de archivos incluye `dist` y `docs`. El script `prepack` compila antes del empaquetado. Los specs permanecen en `src`.

Si reubicas una declaración, retira las salidas obsoletas de la ubicación anterior. Conserva las firmas públicas mientras actualizas a los consumidores. Coordina la entrega del Shell y los MF cuando una capacidad cambie.
