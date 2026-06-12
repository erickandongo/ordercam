// This file can be replaced during build by using the `fileReplacements` array.
// `ng build` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
  firebase: {
    apiKey: 'AIzaSyChAtnr8iG0LCG9HTze0CXDJnYr34QQ19U',
    authDomain: 'ordercam-dev.firebaseapp.com',
    projectId: 'ordercam-dev',
    storageBucket: 'ordercam-dev.firebasestorage.app',
    messagingSenderId: '163897048907',
    appId: '1:163897048907:web:28ff3ab1cca8553a50b2ce',
  },
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/plugins/zone-error';  // Included with Angular CLI.
