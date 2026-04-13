import { useState } from 'react';
import ProgressBar from './ProgressBar';
import Step1RoleSelection from './Step1RoleSelection';
import Step2LocationSelection from './Step2LocationSelection';
import Step3AccountStatus from './Step3AccountStatus';
import Step4EligibilityCheck from './Step4EligibilityCheck';
import Step5VehicleInfo from './Step5VehicleInfo';
import Step6PersonalDetails from './Step6PersonalDetails';
import { RegistrationData, UserRole, Location, AccountStatus, LicenseType } from '../../types';
import { supabase } from '../../lib/supabase';
import { CheckCircle, ArrowLeft } from 'lucide-react';

interface CustomerRegistrationProps {
  onBackToHome?: () => void;
}

export default function CustomerRegistration({ onBackToHome }: CustomerRegistrationProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [formData, setFormData] = useState<RegistrationData>({
    role: null,
    location: null,
    accountStatus: null,
    hasBluIC: null,
    licenseType: null,
    hasCriminalRecord: null,
    hasPSV: null,
    hasCar: null,
    hasMotorcycle: null,
    fullName: '',
    icNumber: '',
    email: '',
    mobileNumber: '',
    state: '',
  });

  const completeStep = (step: number) => {
    if (!completedSteps.includes(step)) {
      setCompletedSteps([...completedSteps, step]);
    }
  };

  const handleStep1 = (role: UserRole) => {
    setFormData({ ...formData, role });
    completeStep(1);
    setCurrentStep(2);
  };

  const handleStep2 = (location: Location) => {
    setFormData({ ...formData, location });
    completeStep(2);
    setCurrentStep(3);
  };

  const handleStep3 = (accountStatus: AccountStatus) => {
    setFormData({ ...formData, accountStatus });
    completeStep(3);
    setCurrentStep(4);
  };

  const handleStep4 = (data: {
    hasBluIC: boolean;
    licenseType: LicenseType;
    hasCriminalRecord: boolean;
  }) => {
    setFormData({ ...formData, ...data });
    completeStep(4);
    setCurrentStep(5);
  };

  const handleStep5 = (data: any) => {
    setFormData({ ...formData, ...data });
    completeStep(5);
    setCurrentStep(6);
  };

  const handleStep6 = async (data: {
    fullName: string;
    icNumber: string;
    email: string;
    mobileNumber: string;
    state: string;
  }) => {
    setIsSubmitting(true);

    try {
      const finalData = {
        role: formData.role,
        location: formData.location,
        account_status: formData.accountStatus,
        has_blue_ic: formData.hasBluIC,
        license_type: formData.licenseType,
        has_criminal_record: formData.hasCriminalRecord,
        has_psv: formData.hasPSV,
        has_car: formData.hasCar,
        car_model: formData.carModel,
        car_year: formData.carYear,
        has_motorcycle: formData.hasMotorcycle,
        full_name: data.fullName,
        ic_number: data.icNumber,
        email: data.email,
        mobile_number: data.mobileNumber,
        state: data.state,
      };

      const { error } = await supabase.from('customers').insert([finalData]);

      if (error) throw error;

      completeStep(6);
      setIsSuccess(true);
    } catch (error: any) {
      console.error('Error submitting registration:', error);
      alert('Failed to submit registration. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStepClick = (step: number) => {
    setCurrentStep(step);
  };

  const handleBack = (targetStep: number) => {
    setCurrentStep(targetStep);
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-2xl text-center transform animate-fadeIn">
          <div className="w-28 h-28 bg-gradient-to-br from-green-400 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg animate-bounce-once">
            <CheckCircle className="w-16 h-16 text-white" />
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-4">
            Registration Successful!
          </h2>
          <p className="text-gray-700 mb-6 text-lg leading-relaxed">
            Thank you for registering with <span className="font-semibold text-emerald-600">Grab Hub Puchong</span>.
            Our dedicated team will contact you shortly via WhatsApp at <span className="font-semibold">{formData.mobileNumber}</span> to proceed with your application.
          </p>
          <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border-l-4 border-emerald-500 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700">
              Please keep your phone accessible and check your WhatsApp for updates from our team.
            </p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg font-semibold hover:from-emerald-600 hover:to-teal-700 transform hover:scale-105 transition-all shadow-lg"
          >
            Register Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-40"></div>

      <div className="container mx-auto py-8 relative z-10">
        {onBackToHome && (
          <button
            onClick={onBackToHome}
            className="mb-4 inline-flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all backdrop-blur-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        )}

        <div className="text-center mb-8">
          <div className="inline-block bg-gradient-to-r from-emerald-400 to-teal-400 p-1 rounded-2xl mb-4">
            <div className="bg-slate-900 px-8 py-4 rounded-xl">
              <h1 className="text-5xl font-bold bg-gradient-to-r from-emerald-300 to-teal-300 bg-clip-text text-transparent mb-2">
                Grab Hub Puchong
              </h1>
              <p className="text-gray-300 text-lg">Official Registration Portal</p>
            </div>
          </div>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Join the Grab driver community in Puchong. Complete your registration in 6 simple steps and start earning with Grab today.
          </p>
        </div>

        <ProgressBar
          currentStep={currentStep}
          completedSteps={completedSteps}
          onStepClick={handleStepClick}
        />

        <div className="mt-8">
          {currentStep === 1 && <Step1RoleSelection onSelect={handleStep1} />}
          {currentStep === 2 && formData.role && (
            <Step2LocationSelection
              userRole={formData.role}
              onSelect={handleStep2}
              onBack={() => handleBack(1)}
            />
          )}
          {currentStep === 3 && formData.role && (
            <Step3AccountStatus
              userRole={formData.role}
              onSelect={handleStep3}
              onBack={() => handleBack(2)}
            />
          )}
          {currentStep === 4 && formData.role && (
            <Step4EligibilityCheck
              userRole={formData.role}
              onComplete={handleStep4}
              onBack={() => handleBack(3)}
            />
          )}
          {currentStep === 5 && formData.role && (
            <Step5VehicleInfo
              userRole={formData.role}
              onComplete={handleStep5}
              onBack={() => handleBack(4)}
            />
          )}
          {currentStep === 6 && (
            <Step6PersonalDetails
              onSubmit={handleStep6}
              onBack={() => handleBack(5)}
              isSubmitting={isSubmitting}
            />
          )}
        </div>
      </div>
    </div>
  );
}
