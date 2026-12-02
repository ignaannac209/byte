import { environment } from '../../environments/environment';


export const hasMapboxToken = (): boolean => /^pk\./.test(environment.mapboxToken ?? '');

type MapboxGL = typeof import('mapbox-gl/esm');
let loading: Promise<MapboxGL> | null = null;


export function loadMapbox(): Promise<MapboxGL> {
  loading ??= import('mapbox-gl/esm').then((gl) => {
    gl.setAccessToken(environment.mapboxToken);
    gl.setWorkerUrl(new URL('assets/mapbox-gl/esm/worker.js', document.baseURI).toString());
    return gl;
  });
  return loading;
}
