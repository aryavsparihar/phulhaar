import {flatRoutes} from '@react-router/fs-routes';
import {type RouteConfig} from '@react-router/dev/routes';
import {hydrogenRoutes} from '@shopify/hydrogen';

export default hydrogenRoutes([
  /*
   * Every file under app/routes is a route, test files included, so a test sitting beside the
   * route it tests gets bundled into the worker — and it brings Vitest with it. Vitest uses
   * FinalizationRegistry, which workerd does not have, so the whole server fails to boot with an
   * error naming a file nobody would think to look at. Ignoring them keeps a route's tests next
   * to the route, which is where they belong.
   */
  ...(await flatRoutes({ignoredRouteFiles: ['**/*.test.*']})),
  // Manual route definitions can be added to this array, in addition to or instead of using the `flatRoutes` file-based routing convention.
  // See https://reactrouter.com/api/framework-conventions/routes.ts#routests
]) satisfies RouteConfig;
