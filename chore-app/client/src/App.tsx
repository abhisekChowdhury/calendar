import MemberPanel from './components/MemberPanel';
import CalendarView from './components/CalendarView';

export default function App() {
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <MemberPanel />
      <CalendarView />
    </div>
  );
}
