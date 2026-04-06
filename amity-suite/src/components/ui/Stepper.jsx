import { Icon } from "../ui/Icon";
import { STEP_META } from "../../constants/config";
import { M } from "../../constants/theme";

export function Stepper({ current }) {
  const iconMap = {
    Grid:     Icon.Grid,
    Database: Icon.Database,
    Link:     Icon.Link,
    Sliders:  Icon.Sliders,
  };

  return (
    <div className="flex items-center px-1">
      {STEP_META.map((step, index) => {
        const isDone   = step.id < current;
        const isActive = step.id === current;
        const StepIcon = iconMap[step.icon];

        return (
          <div key={step.id} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              {/* Circle */}
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl shadow-sm transition-all"
                style={{
                  background: isDone ? "#16A34A" : isActive ? M : "#F1F5F9",
                  color: isDone || isActive ? "white" : "#94A3B8",
                }}
              >
                {isDone
                  ? <Icon.Check className="h-4 w-4" />
                  : <StepIcon className="h-4 w-4" />
                }
              </div>

              {/* Label */}
              <p
                className="mt-1.5 text-[11px] font-bold text-center"
                style={{ color: isActive ? M : isDone ? "#16A34A" : "#94A3B8" }}
              >
                {step.label}
              </p>
            </div>

            {/* Connector line */}
            {index < STEP_META.length - 1 && (
              <div
                className="mx-2 mb-5 flex-1 h-0.5"
                style={{ background: step.id < current ? "#16A34A" : "#E2E8F0" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
