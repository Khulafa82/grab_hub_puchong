import { Check } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
  completedSteps: number[];
  onStepClick: (step: number) => void;
}

export default function ProgressBar({ currentStep, completedSteps, onStepClick }: ProgressBarProps) {
  const steps = [
    { number: 1, label: 'Role' },
    { number: 2, label: 'Location' },
    { number: 3, label: 'Account' },
    { number: 4, label: 'Eligibility' },
    { number: 5, label: 'Vehicle' },
    { number: 6, label: 'Details' },
  ];

  const handleClick = (stepNumber: number) => {
    if (completedSteps.includes(stepNumber) || stepNumber < currentStep) {
      onStepClick(stepNumber);
    } else {
      alert('⚠️ Please complete previous steps first.');
    }
  };

  return (
    <div className="w-full py-8">
      <div className="flex items-center justify-between max-w-4xl mx-auto px-4">
        {steps.map((step, index) => (
          <div key={step.number} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <button
                onClick={() => handleClick(step.number)}
                disabled={!completedSteps.includes(step.number) && step.number > currentStep}
                className={`w-12 h-12 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${
                  completedSteps.includes(step.number)
                    ? 'bg-green-500 text-white cursor-pointer hover:bg-green-600'
                    : step.number === currentStep
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-300 text-gray-600 cursor-not-allowed'
                }`}
              >
                {completedSteps.includes(step.number) ? (
                  <Check className="w-6 h-6" />
                ) : (
                  step.number
                )}
              </button>
              <span className={`mt-2 text-xs font-medium ${
                step.number === currentStep ? 'text-blue-600' : 'text-gray-600'
              }`}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={`h-1 flex-1 mx-2 ${
                completedSteps.includes(step.number) ? 'bg-green-500' : 'bg-gray-300'
              }`} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
