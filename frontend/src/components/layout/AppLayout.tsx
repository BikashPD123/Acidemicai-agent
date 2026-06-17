import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen bg-lumina-background bg-diffusion">
      <Sidebar />
      <main className="flex-1 lg:ml-[260px] min-h-screen relative-z">
        <div className="p-6 lg:p-10 max-w-[1600px] mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
