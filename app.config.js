// Estende o app.json com ajustes de build do Android (tamanho do APK).
// O EAS define MUVORA_SLIM=1 no perfil "preview" (ver eas.json).
module.exports = ({ config }) => {
  const slim = process.env.MUVORA_SLIM === '1';

  return {
    ...config,
    plugins: [
      ...(config.plugins ?? []),
      [
        'expo-build-properties',
        {
          android: {
            // Remove código e recursos não usados (R8) em builds de release.
            enableMinifyInReleaseBuilds: true,
            enableShrinkResourcesInReleaseBuilds: true,
            // Comprime as bibliotecas nativas dentro do APK.
            useLegacyPackaging: true,
            // O app não usa GIF nem WebP.
            gifEnabled: false,
            webpEnabled: false,
            // Só a arquitetura dos celulares modernos (apenas nos builds de teste).
            // Não use isto em builds para a Play Store.
            ...(slim ? { buildArchs: ['arm64-v8a'] } : {}),
          },
        },
      ],
    ],
  };
};
