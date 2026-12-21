import {
  fromPackageJson,
  withNativeFederation,
} from '@angular-architects/native-federation/config';
import { MODULO_EXPUESTO } from 'posta-mf-contrato';

const singleton = {
  singleton: true,
  strictVersion: true,
  requiredVersion: 'auto',
  build: 'package',
};

export default withNativeFederation({
  name: 'posta-admision-mf',
  exposes: { [MODULO_EXPUESTO]: './src/app/core/integracion-shell/montar.ts' },
  shared: fromPackageJson(singleton)
    .patch(['@angular/*'], { includeSecondaries: { keepAll: true } })
    .override({ '@angular/common/locales/es-CO': singleton }),
  skip: [
    'posta-mf-contrato',
    '@lucide/angular',
    'rxjs/testing',
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/webSocket',
  ],
  features: { denseChunking: true, denseExternals: true, strictImports: false },
});
