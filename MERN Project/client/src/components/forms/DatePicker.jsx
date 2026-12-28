import { forwardRef } from 'react';
import { Calendar } from 'lucide-react';
import { Input } from './Input';

export const DatePicker = forwardRef(function DatePicker(
  { type = 'date', ...props },
  ref
) {
  return (
    <Input
      ref={ref}
      type={type}
      leftIcon={<Calendar className="h-4 w-4" aria-hidden="true" />}
      {...props}
    />
  );
});
