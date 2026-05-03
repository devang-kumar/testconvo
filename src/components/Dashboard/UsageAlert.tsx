import { useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { getCurrentUsage, UsageLimit, getUsageAlertLevel, getUsageAlertMessage } from '../../lib/usage';

interface UsageAlertProps {
  businessId: string;
}

export default function UsageAlert({ businessId }: UsageAlertProps) {
  const [usage, setUsage] = useState<UsageLimit | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    loadUsage();
  }, [businessId]);

  const loadUsage = async () => {
    const data = await getCurrentUsage(businessId);
    setUsage(data);
  };

  if (!usage || usage.isUnlimited || dismissed) {
    return null;
  }

  const alertLevel = getUsageAlertLevel(usage.percentage);
  const alertMessage = getUsageAlertMessage(alertLevel);

  if (alertLevel === 'safe' || !alertMessage) {
    return null;
  }

  const alertStyles = {
    warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
    critical: 'bg-orange-50 border-orange-200 text-orange-800',
    exceeded: 'bg-red-50 border-red-200 text-red-800',
  };

  const style = alertStyles[alertLevel as keyof typeof alertStyles] || alertStyles.warning;

  return (
    <div className={`border rounded-lg p-4 mb-6 ${style}`}>
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold">{alertMessage}</p>
          <p className="text-sm mt-1">
            {usage.used.toLocaleString()} / {usage.limit.toLocaleString()} conversations used this month
          </p>
          {alertLevel === 'exceeded' && (
            <button
              onClick={() => window.location.href = '/pricing'}
              className="mt-2 text-sm underline hover:no-underline font-semibold"
            >
              Upgrade Now
            </button>
          )}
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="hover:opacity-70 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
