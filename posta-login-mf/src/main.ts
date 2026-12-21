import { initFederation } from '@angular-architects/native-federation';

// Primero se registra el mapa de importaciones. Angular entra después, en bootstrap.
initFederation({})
  .then(async () => {
    const inicio = await import('./bootstrap');
    await inicio.inicioIndependiente;
  })
  .catch(() => {
    const alerta = document.querySelector<HTMLElement>('#fallo-arranque')!;
    alerta.hidden = false;
    alerta.querySelector('button')!.onclick = () => location.reload();
  });
