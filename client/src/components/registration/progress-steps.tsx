import { Check } from "lucide-react";

interface ProgressStepsProps {
  currentStep: number;
  totalSteps?: number;
}

export function ProgressSteps({ currentStep, totalSteps = 4 }: ProgressStepsProps) {
  const steps = [
    "Registration",
    "Verification",
    "Payment",
    "Certificate"
  ];

  return (
    <div className="flex items-center justify-center">
      <div className="flex items-center space-x-4">
        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          
          return (
            <div key={step} className="flex items-center">
              <div className="flex items-center">
                <div className={`h-10 w-10 rounded-full flex items-center justify-center font-medium ${
                  isCompleted 
                    ? "bg-green-500 text-white" 
                    : isActive 
                    ? "step-active text-white" 
                    : "bg-gray-300 text-gray-600"
                }`}>
                  {isCompleted ? <Check className="h-5 w-5" /> : stepNumber}
                </div>
                <span className={`ml-2 font-medium ${
                  isCompleted 
                    ? "text-green-600" 
                    : isActive 
                    ? "text-ghana-red" 
                    : "text-gray-600"
                }`}>
                  {step}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`h-1 w-12 ml-4 ${
                  isCompleted ? "bg-green-500" : "bg-gray-300"
                }`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
