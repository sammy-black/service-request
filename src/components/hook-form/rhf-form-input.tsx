import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { FormInput, type FormInputProps } from "@/components/form/form-input";

type RHFFormInputProps<T extends FieldValues> = Omit<
  FormInputProps,
  "name" | "value" | "onChange" | "onBlur" | "ref" | "error"
> & {
  name: Path<T>;
  control: Control<T>;
};

export function RHFFormInput<T extends FieldValues>({
  name,
  control,
  ...props
}: RHFFormInputProps<T>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormInput
          {...props}
          {...field}
          value={typeof field.value === "string" ? field.value : ""}
          error={fieldState.error?.message}
        />
      )}
    />
  );
}
