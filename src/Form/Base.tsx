
import { createContext, useContext, useRef, type MouseEvent, type SubmitEvent, type ReactNode } from "react";
import type { FormTextProps } from "./FormText";
import FormText from "./FormText";

export type FormFieldType = FormTextProps;

type FormValues = Record<string, any>;
type FormErrors = Record<string, string>;
type FormResult = {
    isValid: boolean,
    values: FormValues;
    errors: FormErrors;
}

export type Field<T extends string | any = string> = {
    name: string;
    getValue(): T;
    getValues?(): T[];
    focus(): void;
    setValue(s: T): void;
    setValues?(s: T[]): void;
    validate?: () => string | null;
}

type TFormContext = {
    fieldConfig: FormFieldType[];
    register: (field: Field) => void;
    validateForm: () => { isValid: boolean, errors: Record<string, string> };
    onSubmit?: (e: any) => void;
    onSubmitClick?: (e: any) => void;

}
const Context = createContext<TFormContext>({} as TFormContext);

type ProviderProps = {
    children: ReactNode
    onSubmit?: (values: FormValues) => void
    onInvalid?: (errors: FormErrors) => void
    items: FormFieldType[];
};

export const Provider = ({ children, items, onSubmit, onInvalid }: ProviderProps) => {
    const fields = useRef<Record<string, Field>>({});
    function register(field: Field) {
        fields.current[field.name] = field;
    }
    function getValues(): FormValues {
        const values: FormValues = {};

        Object.values(fields.current).forEach(field => {
            values[field.name] = field.getValue();
        });

        return values;
    }

    function validateForm() {
        const newErrors: Record<string, string> = {};
        let firstInvalidField: boolean = false;
        Object.values(fields.current).forEach(field => {
            const error = field.validate?.();
            if (error) {
                newErrors[field.name] = error;
                if (!firstInvalidField) {
                    firstInvalidField = true;
                    window.setTimeout(() => field.focus());
                }
            }
        });


        return {
            isValid: Object.keys(newErrors).length === 0,
            errors: newErrors
        };

    }
    function validateAndGetFormData(): FormResult {
        const { isValid, errors } = validateForm();
        const values = getValues();

        return {
            isValid, values,
            errors
        }
    }
    function handleSubmission() {
        const result = validateAndGetFormData();
        if (!result.isValid) {
            onInvalid?.(result.errors);
        } else onSubmit?.(result.values);
    }
    function handleSubmit(e: SubmitEvent) {
        e.preventDefault();
        handleSubmission();
    }
    function handleSubmitClick(e: MouseEvent) {
        e.preventDefault();
        handleSubmission();
    }

    return (
        <Context.Provider value={{
            fieldConfig: items,
            register,
            validateForm,
            onSubmit: handleSubmit,
            onSubmitClick: handleSubmitClick,
        }}>
            {children}
        </Context.Provider>
    );
}
export const useFormConext = () => {
    const context = useContext(Context);
    if (!context) {
        throw new Error("useFormConext must be used within a FormFieldsProvider");
    }
    return context;
}
type FormProps = {
    children: ReactNode
}

export const FORM = ({ children }: FormProps) => {
    const { onSubmit } = useFormConext();

    return (<form noValidate onSubmit={onSubmit}>
        {children}
    </form>)
}

export const FIELDS = () => {
    const { fieldConfig } = useFormConext();
    return (<div className="flex gap-4 flex-col">
        {fieldConfig.map(def => {
            switch (def.type) {
                case "text":
                case "tel":
                case "email":
                case "password":
                    return <FormText key={def.id} {...def} />
                default:
                    throw new Error("Unsupported Field Type");
            }
        })}
    </div>)
}

export const SUBMIT = () => {
    const { onSubmitClick } = useFormConext();
    return <div className="mt-10">
        <button className="bg-white text-black dark:bg-black dark:text-gray-300 px-8 py-2 rounded-lg" type="submit" onClick={onSubmitClick}>Submit</button>
    </div>
}
export default Provider;