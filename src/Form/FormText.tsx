
import { useEffect, useRef, useState, type FormEvent, } from "react"
import { useFormConext, type Field } from "./Base";
type InputTypes = 'text' | 'email' | 'tel' | 'password';
type ErrorMessages = {
    mandatory: string;
    minLength: string;
    maxLength: string;
    pattern: string;
}
type PropsCommon = {
    id: string;
    name: string;
    label: string;
    required?: boolean;
    errors?: Partial<ErrorMessages>;
    placeholder?: string;
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    type?: InputTypes;
    onInvalid?: (e: FormEvent<HTMLInputElement>) => void;
}

export type FormTextProps = PropsCommon;

const UseFormText = (props: FormTextProps) => {
    const { errors, minLength, maxLength, required, pattern, name, } = props;
    const inputRef = useRef<HTMLInputElement>(null);
    const [valueLength, setValueLength] = useState<number>(0);
    const [errorMsg, setErrorMsg] = useState<string>('');
    const { register } = useFormConext();

    const getValue = () => {
        return inputRef.current?.value.trim() || "";
    }
    const setValue = (v: string) => {
        if (inputRef.current) {
            inputRef.current.value = v;
        }
    }
    function validate() {
        let msg = null;
        if (!inputRef.current) {
            return msg;
        }
        const value = getValue();
        if (required && !value) {
            msg = errors?.mandatory || 'This field is required';
        } else if (minLength && value.length < minLength) {
            msg = errors?.minLength || `Minimum length is ${inputRef.current.minLength}`;
        } else if (maxLength && value.length > maxLength) {
            //only for edge cases, ideally this would never happen
            msg = errors?.maxLength || `Maximum length is ${inputRef.current.maxLength}`;
        } else if (pattern) {
            const regex = new RegExp(pattern);
            if (!regex.test(value)) {
                msg = errors?.pattern || 'Invalid format';
            }
        }
        if (msg) {
            setErrorMsg(msg);
        } else {
            setErrorMsg('');
        }
        return msg;
    }

    function handleInput() {
        //reset`` error state on input
        if (errorMsg) setErrorMsg('');
        setValueLength(getValue().length);
    }
    function getError() {
        return errorMsg;
    }

    useEffect(() => {
        const field: Field = {
            name,
            getValue,
            setValue,
            focus: () => inputRef.current?.focus(),
            validate
        };

        register(field);

        // return () => unregister(props.name);
    }, [name, register]);

    return { getValue, setValue, inputRef, errorMsg, handleInput, validate, getError, valueLength }
}

const FormText = (props: FormTextProps) => {
    const { errorMsg, handleInput, inputRef, valueLength } = UseFormText(props);

    const { id, type = 'text', onInvalid, label, errors, ...comonProps } = props;

    return (
        <div className="form-text flex flex-col gap-2">
            <label htmlFor={id} className="flex justify-between">
                <span>{label}{comonProps.required && ("*")}</span>
                {comonProps.maxLength && (<span className="flex gap-2"><span>{valueLength}</span>/ <span>{comonProps.maxLength}</span></span>)}
            </label>
            <input
                className="px-2 py-1 rounded-md border border-gray-200 focus:outline-2"
                ref={inputRef}
                type={type}
                id={id}
                onInput={handleInput}
                {...comonProps} />
            {errorMsg && <div className="text-sm text-red-500">{errorMsg}</div>}
        </div>
    )
}
export default FormText;