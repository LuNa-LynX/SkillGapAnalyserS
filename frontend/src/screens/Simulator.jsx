import OverthinkingSimulator from "../features/OverthinkingSimulator.jsx";
import ReverseMotivation from "../features/ReverseMotivation.jsx";
import ProcrastinationTimer from "../features/ProcrastinationTimer.jsx";
import AIDependencyCheck from "../features/AIDependencyCheck.jsx";
import DailyDocumentary from "../features/DailyDocumentary.jsx";
import FocusBaitTest from "../features/FocusBaitTest.jsx";

export default function Simulator({ onToast, onRefresh }) {
  return (
    <div className="space-y-4">
      <FocusBaitTest onToast={onToast} onRefresh={onRefresh} />
      <OverthinkingSimulator onToast={onToast} onRefresh={onRefresh} />
      <ProcrastinationTimer onToast={onToast} onRefresh={onRefresh} />
      <ReverseMotivation onToast={onToast} onRefresh={onRefresh} />
      <AIDependencyCheck onToast={onToast} onRefresh={onRefresh} />
      <DailyDocumentary onToast={onToast} onRefresh={onRefresh} />
    </div>
  );
}