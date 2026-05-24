
import { useState } from "react";
import * as FORM from "./Form/Base";

const DemoForm = () => {
  const [msg, setMsg] = useState("");
  const [error, setErr] = useState("");
  return (
    <FORM.Provider
      items={[
        {
          type: 'text',
          id: 'name',
          name: 'name',
          label: 'Name',
          required: true,
          placeholder: 'name',
          minLength: 2,
        },
        {
          id: 'phone',
          type: 'tel',
          name: 'phone',
          label: "Phone",
          required: true,
          placeholder: 'Optional',
          maxLength: 10,
          pattern: '\\d{10}'
        }
      ]}
      onSubmit={(values) => {
        setMsg('Submitted with : ' + JSON.stringify(values));
        setErr('');
      }}
      onInvalid={(errors) => {
        setErr('Form Invalid : ' + JSON.stringify(errors))
        setMsg('')
      }}
    >
      <FORM.FORM>
        {msg && <div className="flex flex-col border p-2 font-mono text-sm text-green-600">{msg}</div>}
        {error && <div className="flex flex-col border p-2 font-mono text-sm text-red-600">{error}</div>}
        <FORM.FIELDS />
        <FORM.SUBMIT />
      </FORM.FORM>
    </FORM.Provider>
  );
}

export default DemoForm;