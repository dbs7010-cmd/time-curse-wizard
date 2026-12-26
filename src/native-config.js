// Fill these in after creating the Firebase project and the AdMob app (docs/STORE_RELEASE.md).
// None of these are secrets: they ship inside every app. Server keys never go here.
export const NATIVE_CONFIG={
  // Cloud Functions base URL, e.g. https://asia-northeast3-<project-id>.cloudfunctions.net/api
  apiBase:'https://asia-northeast3-time-curse-wizard.cloudfunctions.net/api',
  admob:{
    // Google's public test units until the real AdMob units exist. testing:true shows test ads only.
    testing:true,
    android:{rewarded:'ca-app-pub-3940256099942544/5224354917'},
    ios:{rewarded:'ca-app-pub-3940256099942544/1712485313'},
  },
};
