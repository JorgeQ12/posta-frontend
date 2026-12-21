import { initFederation } from '@angular-architects/native-federation';

const carga = document.querySelector<HTMLDialogElement>('#carga')!;
carga.addEventListener('cancel', (evento) => evento.preventDefault());
carga.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape') evento.stopPropagation();
});
carga.showModal();

// Primero se registra el mapa de importaciones. Angular entra después, en bootstrap.
initFederation({})
  .then(async (runtime) => {
    const inicio = await import('./bootstrap');
    await inicio.iniciarShell(runtime);
  })
  .catch(() => {
    carga.close();
    const alerta = document.querySelector<HTMLElement>('#fallo-arranque')!;
    alerta.hidden = false;
    alerta.querySelector('button')!.onclick = () => location.reload();
  });
