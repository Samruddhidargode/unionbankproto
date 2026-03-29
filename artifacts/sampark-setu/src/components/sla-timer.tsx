import { useState, useEffect } from 'react';
import { formatDistanceToNow, isPast, parseISO } from 'date-fns';
import { clsx } from 'clsx';
import { Clock, AlertTriangle } from 'lucide-react';

interface SlaTimerProps {
  deadline: string;
  status: string;
}

export function SlaTimer({ deadline, status }: SlaTimerProps) {
  const [timeLeft, setTimeLeft] = useState<string>('');
  const [isExpired, setIsExpired] = useState(false);
  const [isWarning, setIsWarning] = useState(false);

  useEffect(() => {
    if (status === 'Resolved' || status === 'Escalated') {
      setTimeLeft('Stopped');
      return;
    }

    const calculateTime = () => {
      try {
        const date = parseISO(deadline);
        const past = isPast(date);
        setIsExpired(past);
        
        // Warning if less than 30 mins left
        const diffInMins = (date.getTime() - new Date().getTime()) / (1000 * 60);
        setIsWarning(!past && diffInMins < 30);
        
        setTimeLeft(past 
          ? `Expired ${formatDistanceToNow(date)} ago` 
          : `${formatDistanceToNow(date, { addSuffix: false })} left`
        );
      } catch (e) {
        setTimeLeft('Invalid date');
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 60000); // Update every minute
    return () => clearInterval(interval);
  }, [deadline, status]);

  if (status === 'Resolved' || status === 'Escalated') {
    return (
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
        <Clock className="w-3.5 h-3.5" />
        <span>{status}</span>
      </div>
    );
  }

  return (
    <div className={clsx(
      "flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-md border w-fit transition-colors",
      isExpired ? "bg-destructive/10 text-destructive border-destructive/20" : 
      isWarning ? "bg-warning/10 text-warning border-warning/20" : 
      "bg-success/10 text-success border-success/20"
    )}>
      {isExpired ? <AlertTriangle className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
      <span>{timeLeft}</span>
    </div>
  );
}
