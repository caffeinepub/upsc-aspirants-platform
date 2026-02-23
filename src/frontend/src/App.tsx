import { createRouter, createRoute, createRootRoute, RouterProvider, Outlet } from '@tanstack/react-router';
import Layout from './components/Layout';
import DailyUpdates from './pages/DailyUpdates';
import UpdateDetail from './pages/UpdateDetail';
import ExamListing from './pages/ExamListing';
import TakeExam from './pages/TakeExam';
import ExamResults from './pages/ExamResults';
import Subscription from './pages/Subscription';
import Home from './pages/Home';

const rootRoute = createRootRoute({
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: Home,
});

const dailyUpdatesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/daily-updates',
  component: DailyUpdates,
});

const updateDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/daily-updates/$updateId',
  component: UpdateDetail,
});

const examsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/exams',
  component: ExamListing,
});

const takeExamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/exams/$examId/take',
  component: TakeExam,
});

const examResultsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/exams/results/$attemptId',
  component: ExamResults,
});

const subscriptionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/subscription',
  component: Subscription,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  dailyUpdatesRoute,
  updateDetailRoute,
  examsRoute,
  takeExamRoute,
  examResultsRoute,
  subscriptionRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
