import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type FormInputProps = InputProps & {
  label: string;
  error?: string;
};

export function FormInput({
  label,
  id,
  name,
  error,
  ...props
}: FormInputProps) {
  const inputId = id ?? name;
  const messageId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={inputId}>{label}</Label>
      <Input
        {...props}
        id={inputId}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? messageId : undefined}
      />
      {error ? (
        <p className="text-xs text-red-700 dark:text-red-300" id={messageId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
