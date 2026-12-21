import {
  fromPackageJson,
  withNativeFederation,
} from '@angular-architects/native-federation/config';

const singleton = {
  singleton: true,
  strictVersion: true,
  requiredVersion: 'auto',
  build: 'package',
};

export default withNativeFederation({
  name: 'posta-shell',
  shared: fromPackageJson(singleton)
    .patch(['@angular/*'], { includeSecondaries: { keepAll: true } })
    .override({ '@angular/common/locales/es-CO': singleton }),
  skip: [
    'posta-mf-contrato',
    '@lucide/angular',
    'qrcode-generator',
    'rxjs/testing',
    'rxjs/ajax',
    'rxjs/fetch',
    'rxjs/webSocket',
  ],
  features: { denseChunking: true, denseExternals: true, strictImports: false },
});
